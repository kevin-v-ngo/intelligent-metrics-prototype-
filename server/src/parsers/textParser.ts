import { Series, TsdumpDB } from '../types/index.js';
import { generateSeriesKey } from './gobParser.js';

/**
 * Parse text format tsdump (Prometheus/OpenMetrics-like format)
 * Expected format:
 * metric_name{label1="value1",label2="value2"} 123.45 1234567890
 * or:
 * metric_name 123.45 1234567890
 */
export function parseTextFormat(text: string): TsdumpDB {
  const lines = text.split('\n');
  const seriesMap = new Map<string, Series>();
  const metricsIndex = new Map<string, Set<string>>();

  let linesTotal = lines.length;
  let linesParsed = 0;
  let linesSkipped = 0;
  let minT = Infinity;
  let maxT = -Infinity;

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines and comments
    if (!trimmed || trimmed.startsWith('#')) {
      linesSkipped++;
      continue;
    }

    try {
      const parsed = parseTextLine(trimmed);
      if (!parsed) {
        linesSkipped++;
        continue;
      }

      const { metric, labels, timestamp, value } = parsed;
      const key = generateSeriesKey(metric, labels);

      // Get or create series
      let series = seriesMap.get(key);
      if (!series) {
        series = {
          key,
          metric,
          labels,
          points: [],
        };
        seriesMap.set(key, series);

        // Update metrics index
        if (!metricsIndex.has(metric)) {
          metricsIndex.set(metric, new Set());
        }
        metricsIndex.get(metric)!.add(key);
      }

      // Add point (deduplicate later)
      series.points.push({ t: timestamp, v: value });

      // Update time range
      minT = Math.min(minT, timestamp);
      maxT = Math.max(maxT, timestamp);

      linesParsed++;
    } catch (err) {
      linesSkipped++;
      continue;
    }
  }

  // Sort points and deduplicate
  const series = Array.from(seriesMap.values()).map((s) => ({
    ...s,
    points: deduplicatePoints(s.points.sort((a, b) => a.t - b.t)),
  }));

  // Convert metrics index to final format
  const metricsIndexFinal: Record<string, string[]> = {};
  for (const [metric, keys] of metricsIndex.entries()) {
    metricsIndexFinal[metric] = Array.from(keys);
  }

  return {
    series,
    metricsIndex: metricsIndexFinal,
    timeRange: {
      minT: minT === Infinity ? 0 : minT,
      maxT: maxT === -Infinity ? 0 : maxT,
    },
    parseStats: {
      linesTotal,
      linesParsed,
      linesSkipped,
      seriesCount: series.length,
      metricsCount: metricsIndex.size,
    },
  };
}

interface ParsedLine {
  metric: string;
  labels: Record<string, string>;
  timestamp: number;
  value: number;
}

/**
 * Parse a single line of text format
 */
function parseTextLine(line: string): ParsedLine | null {
  // Try to match: metric_name{labels} value timestamp
  // or: metric_name value timestamp

  const labelsMatch = line.match(/^([a-zA-Z_:][a-zA-Z0-9_:]*)\{([^}]+)\}\s+([-+]?[0-9.eE]+)\s+([0-9]+)$/);
  if (labelsMatch) {
    const [, metric, labelsStr, valueStr, timestampStr] = labelsMatch;
    const labels = parseLabels(labelsStr);
    const value = parseFloat(valueStr);
    const timestamp = parseInt(timestampStr, 10);

    if (isNaN(value) || isNaN(timestamp)) {
      return null;
    }

    return { metric, labels, timestamp, value };
  }

  // Try without labels
  const simpleMatch = line.match(/^([a-zA-Z_:][a-zA-Z0-9_:]*)\s+([-+]?[0-9.eE]+)\s+([0-9]+)$/);
  if (simpleMatch) {
    const [, metric, valueStr, timestampStr] = simpleMatch;
    const value = parseFloat(valueStr);
    const timestamp = parseInt(timestampStr, 10);

    if (isNaN(value) || isNaN(timestamp)) {
      return null;
    }

    return { metric, labels: {}, timestamp, value };
  }

  return null;
}

/**
 * Parse label string: label1="value1",label2="value2"
 */
function parseLabels(labelsStr: string): Record<string, string> {
  const labels: Record<string, string> = {};
  const labelPairs = labelsStr.split(',');

  for (const pair of labelPairs) {
    const match = pair.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*)="([^"]*)"$/);
    if (match) {
      const [, key, value] = match;
      labels[key] = value;
    }
  }

  return labels;
}

/**
 * Deduplicate points with identical timestamp and value
 */
function deduplicatePoints(points: Array<{ t: number; v: number }>) {
  const deduped: Array<{ t: number; v: number }> = [];
  let prev: { t: number; v: number } | null = null;

  for (const point of points) {
    if (!prev || prev.t !== point.t || prev.v !== point.v) {
      deduped.push(point);
      prev = point;
    }
  }

  return deduped;
}
