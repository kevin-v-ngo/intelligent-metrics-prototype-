import { TsdumpDB } from '../types/index.js';

export function buildSystemPrompt(db: TsdumpDB, question: string): string {
  // Get all metrics
  const allMetrics = Object.keys(db.metricsIndex);

  // Fuzzy match relevant metrics based on question
  const relevantMetrics = fuzzyMatchMetrics(question, allMetrics);

  // Build metrics list (show top matches + all if small)
  let metricsList: string;
  if (allMetrics.length <= 20) {
    metricsList = allMetrics.map(m => `  - ${m}`).join('\n');
  } else {
    const topMetrics = relevantMetrics.slice(0, 15);
    metricsList = topMetrics.map(m => `  - ${m}`).join('\n');
    metricsList += `\n  ... and ${allMetrics.length - topMetrics.length} more metrics`;
  }

  // Format time range
  const minDate = new Date(db.timeRange.minT * 1000).toISOString();
  const maxDate = new Date(db.timeRange.maxT * 1000).toISOString();

  const systemPrompt = `You are a CockroachDB diagnostics assistant.
Analyze timeseries data and return chart specifications as JSON.

Available metrics:
${metricsList}

Time range: ${db.timeRange.minT} to ${db.timeRange.maxT} (${minDate} to ${maxDate})

Total series: ${db.parseStats.seriesCount}

CRITICAL: Return ONLY valid JSON matching this exact schema:
{
  "answer": "Brief explanation of what you found (2-3 sentences max)",
  "charts": [
    {
      "title": "Chart title",
      "xLabel": "time",
      "yLabel": "units (e.g., 'CPU %', 'bytes', 'requests/sec')",
      "series": [
        {
          "label": "series name (include important label values)",
          "points": [[epochSec, value], [epochSec, value], ...]
        }
      ]
    }
  ],
  "suggestedFollowups": ["question 1", "question 2", "question 3"]
}

Rules:
- Max 3 charts, prefer 1-2
- Max 12 series per chart
- Max 2000 points per series
- Points MUST be sorted by time ascending
- Only use metrics that exist in the dataset
- If user asks about "CPU", "latency", "QPS", etc., match to actual metric names by substring
- For "zoom" requests, analyze the data to find the spike/anomaly and focus on that time window
- suggestedFollowups should be related questions the user might ask next
- Do NOT include any markdown, explanations, or text outside the JSON object`;

  return systemPrompt;
}

/**
 * Fuzzy match metrics based on question keywords
 */
export function fuzzyMatchMetrics(question: string, allMetrics: string[]): string[] {
  const keywords = question.toLowerCase().split(/\s+/);
  const scored = allMetrics.map((metric) => {
    const lowerMetric = metric.toLowerCase();
    let score = 0;

    for (const kw of keywords) {
      if (lowerMetric.includes(kw)) score += 10;
      if (lowerMetric.startsWith(kw)) score += 5;
      if (lowerMetric === kw) score += 20;
    }

    return { metric, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.metric);
}
