import express from 'express';
import { tsdumpStore } from '../store/tsdumpStore.js';
import { callOpenAI } from '../agent/openaiClient.js';
import { buildSystemPrompt } from '../agent/promptBuilder.js';
import { AskRequest, AskResponse } from '../types/index.js';

const router = express.Router();
const ENV_API_KEY = process.env.OPENAI_API_KEY;

router.post('/', async (req, res) => {
  try {
    const { question, apiKey, timeRangeHint }: AskRequest = req.body;

    // Validate dataset
    const db = tsdumpStore.getDB();
    if (!db) {
      return res.status(400).json({ error: 'No dataset loaded. Please upload a tsdump file first.' });
    }

    // Validate API key
    let activeKey = ENV_API_KEY;
    if (!ENV_API_KEY && !apiKey) {
      return res.status(400).json({
        error: 'No API key provided. Set OPENAI_API_KEY environment variable or provide apiKey in request.',
      });
    }
    if (!ENV_API_KEY && apiKey) {
      activeKey = apiKey;
    }
    // If ENV_API_KEY exists, use it (ignore provided apiKey)

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ error: 'Question is required' });
    }

    console.log(`Processing question: "${question}"`);

    // Build system prompt
    const systemPrompt = buildSystemPrompt(db, question);

    // Call OpenAI
    let agentResponse;
    try {
      agentResponse = await callOpenAI(activeKey!, systemPrompt, question);
    } catch (err) {
      console.error('OpenAI error:', err);
      return res.status(500).json({
        error: 'Failed to get response from OpenAI',
        message: err instanceof Error ? err.message : String(err),
      });
    }

    // Build A2UI messages
    const a2uiMessages = buildA2UIMessages(agentResponse);

    const response: AskResponse = {
      ok: true,
      agent: agentResponse,
      a2ui: {
        surfaceId: 'main',
        messages: a2uiMessages,
      },
    };

    res.json(response);
  } catch (err) {
    console.error('Ask route error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: err instanceof Error ? err.message : String(err),
    });
  }
});

/**
 * Build A2UI surface update messages from agent response
 */
function buildA2UIMessages(agentResponse: any): any[] {
  const messages: any[] = [];

  // Add answer text
  if (agentResponse.answer) {
    messages.push({
      type: 'component',
      component: 'TextBlock',
      props: {
        text: agentResponse.answer,
      },
    });
  }

  // Add charts
  if (agentResponse.charts && agentResponse.charts.length > 0) {
    for (const chart of agentResponse.charts) {
      messages.push({
        type: 'component',
        component: 'LineChart',
        props: chart,
      });
    }
  }

  // Add suggested followups
  if (agentResponse.suggestedFollowups && agentResponse.suggestedFollowups.length > 0) {
    messages.push({
      type: 'component',
      component: 'ChipRow',
      props: {
        chips: agentResponse.suggestedFollowups,
      },
    });
  }

  return messages;
}

export { router as askRouter };
