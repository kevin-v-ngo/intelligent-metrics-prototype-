// Core timeseries data structures

export interface Point {
  t: number; // epoch seconds
  v: number; // value
}

export interface Series {
  key: string; // metric|label1=val1,label2=val2 (sorted)
  metric: string;
  labels: Record<string, string>;
  points: Point[]; // sorted by time ascending
}

export interface TsdumpDB {
  series: Series[];
  metricsIndex: Record<string, string[]>; // metric -> series keys
  timeRange: { minT: number; maxT: number };
  parseStats: {
    linesTotal: number;
    linesParsed: number;
    linesSkipped: number;
    seriesCount: number;
    metricsCount: number;
  };
}

// API request/response types

export interface UploadResponse {
  ok: boolean;
  summary: {
    metricsCount: number;
    seriesCount: number;
    timeRange: { minT: number; maxT: number };
    parseStats: {
      linesTotal: number;
      linesParsed: number;
      linesSkipped: number;
    };
  };
}

export interface MetricsResponse {
  metrics: Array<{
    name: string;
    seriesCount: number;
  }>;
}

export interface PreviewResponse {
  metric: string;
  series: Array<{
    labels: Record<string, string>;
    pointsPreview: Point[];
  }>;
}

export interface AskRequest {
  question: string;
  apiKey?: string;
  timeRangeHint?: { start?: number; end?: number };
}

export interface ChartSeries {
  label: string;
  points: [number, number][]; // [epochSec, value]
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

// File format detection
export type FileFormat = 'gob' | 'gzip' | 'zip' | 'text';
