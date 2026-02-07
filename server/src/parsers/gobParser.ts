import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import { Series, Point } from '../types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface GobOutputSeries {
  metric: string;
  labels: Record<string, string>;
  points: Array<{ t: number; v: number }>;
}

/**
 * Decode gob-encoded tsdump data using Go helper binary
 */
export async function decodeGob(buffer: Buffer): Promise<Series[]> {
  const gobDecoderPath = join(__dirname, '../../gob-decoder/gob-decoder');

  // Check if Go binary exists
  if (!existsSync(gobDecoderPath)) {
    throw new Error(
      'Gob decoder binary not found. Please build it first: cd server/gob-decoder && go build -o gob-decoder'
    );
  }

  return new Promise((resolve, reject) => {
    const proc = spawn(gobDecoderPath);
    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Gob decoder failed with code ${code}: ${stderr}`));
        return;
      }

      try {
        const gobSeries: GobOutputSeries[] = JSON.parse(stdout);
        const series = gobSeries.map((gs) => convertGobSeries(gs));
        resolve(series);
      } catch (err) {
        reject(new Error(`Failed to parse gob decoder output: ${err}`));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`Failed to spawn gob decoder: ${err}`));
    });

    // Write buffer to stdin
    proc.stdin.write(buffer);
    proc.stdin.end();
  });
}

/**
 * Convert gob output format to normalized Series
 */
function convertGobSeries(gs: GobOutputSeries): Series {
  const key = generateSeriesKey(gs.metric, gs.labels);

  return {
    key,
    metric: gs.metric,
    labels: gs.labels,
    points: gs.points.sort((a, b) => a.t - b.t),
  };
}

/**
 * Generate a stable series key from metric and labels
 */
export function generateSeriesKey(
  metric: string,
  labels: Record<string, string>
): string {
  const sortedLabels = Object.keys(labels)
    .sort()
    .map((k) => `${k}=${labels[k]}`)
    .join(',');
  return sortedLabels ? `${metric}|${sortedLabels}` : metric;
}
