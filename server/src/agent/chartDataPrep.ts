import { Point, Series, TsdumpDB } from '../types/index.js';

/**
 * Downsample points using uniform sampling
 */
export function downsample(points: Point[], maxPoints: number): Point[] {
  if (points.length <= maxPoints) {
    return points;
  }

  const step = Math.ceil(points.length / maxPoints);
  const result: Point[] = [];

  for (let i = 0; i < points.length; i += step) {
    result.push(points[i]);
  }

  // Always include the last point
  if (result[result.length - 1] !== points[points.length - 1]) {
    result.push(points[points.length - 1]);
  }

  return result;
}

/**
 * Get series data for a metric within a time range
 */
export function getSeriesData(
  db: TsdumpDB,
  metric: string,
  timeRange?: { start?: number; end?: number },
  maxPointsPerSeries: number = 2000
): Series[] {
  const seriesKeys = db.metricsIndex[metric];
  if (!seriesKeys) {
    return [];
  }

  const series = db.series.filter((s) => s.metric === metric);

  return series.map((s) => {
    let points = s.points;

    // Apply time range filter
    if (timeRange) {
      if (timeRange.start !== undefined) {
        points = points.filter((p) => p.t >= timeRange.start!);
      }
      if (timeRange.end !== undefined) {
        points = points.filter((p) => p.t <= timeRange.end!);
      }
    }

    // Downsample if needed
    points = downsample(points, maxPointsPerSeries);

    return {
      ...s,
      points,
    };
  });
}

/**
 * Convert Series to chart series format
 */
export function seriesToChartSeries(series: Series[]): Array<{
  label: string;
  points: [number, number][];
}> {
  return series.map((s) => {
    // Build label from metric + important labels
    let label = s.metric;
    if (Object.keys(s.labels).length > 0) {
      const labelStr = Object.entries(s.labels)
        .map(([k, v]) => `${k}=${v}`)
        .join(',');
      label = `${s.metric}{${labelStr}}`;
    }

    return {
      label,
      points: s.points.map((p) => [p.t, p.v] as [number, number]),
    };
  });
}
