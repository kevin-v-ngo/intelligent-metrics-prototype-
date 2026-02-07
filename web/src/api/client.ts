export interface UploadSummary {
  metricsCount: number;
  seriesCount: number;
  timeRange: { minT: number; maxT: number };
  parseStats: {
    linesTotal: number;
    linesParsed: number;
    linesSkipped: number;
  };
}

export interface Metric {
  name: string;
  seriesCount: number;
}

export interface ChartSeries {
  label: string;
  points: [number, number][];
}

export interface ChartSpec {
  title: string;
  xLabel: string;
  yLabel: string;
  series: ChartSeries[];
}

export interface AgentResponse {
  answer: string;
  charts: ChartSpec[];
  suggestedFollowups: string[];
}

export interface AskResponse {
  ok: boolean;
  agent: AgentResponse;
  a2ui: {
    surfaceId: string;
    messages: any[];
  };
}

export async function uploadTsdump(file: File): Promise<UploadSummary> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/tsdump', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Upload failed');
  }

  const data = await response.json();
  return data.summary;
}

export async function getMetrics(): Promise<Metric[]> {
  const response = await fetch('/api/metrics');

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch metrics');
  }

  const data = await response.json();
  return data.metrics;
}

export async function askQuestion(
  question: string,
  apiKey?: string
): Promise<AskResponse> {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question, apiKey }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to ask question');
  }

  return response.json();
}
