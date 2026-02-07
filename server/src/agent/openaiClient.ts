import OpenAI from 'openai';
import { AgentResponse } from '../types/index.js';

export async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  userQuestion: string
): Promise<AgentResponse> {
  const client = new OpenAI({ apiKey });

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userQuestion },
      ],
      temperature: 0.3,
      max_tokens: 4000,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Parse JSON response
    let agentResponse: AgentResponse;
    try {
      agentResponse = JSON.parse(content);
    } catch (err) {
      // Retry once if JSON parsing fails
      console.warn('First attempt JSON parse failed, retrying...');
      const retryResponse = await client.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt + '\n\nIMPORTANT: Return ONLY valid JSON, no markdown or extra text.' },
          { role: 'user', content: userQuestion },
        ],
        temperature: 0.3,
        max_tokens: 4000,
        response_format: { type: 'json_object' },
      });

      const retryContent = retryResponse.choices[0]?.message?.content;
      if (!retryContent) {
        throw new Error('No response from OpenAI on retry');
      }

      agentResponse = JSON.parse(retryContent);
    }

    // Validate response structure
    if (!agentResponse.answer || !Array.isArray(agentResponse.charts)) {
      throw new Error('Invalid agent response structure');
    }

    return agentResponse;
  } catch (err) {
    console.error('OpenAI call error:', err);
    throw err;
  }
}
