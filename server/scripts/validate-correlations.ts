import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DataPoint {
  metric: string;
  labels: Record<string, string>;
  value: number;
  timestamp: number;
}

// Parse Prometheus format line
function parseLine(line: string): DataPoint | null {
  const match = line.match(/^(\w+)(?:\{([^}]+)\})?\s+([\d.e+-]+)\s+(\d+)$/);
  if (!match) return null;

  const [, metric, labelsStr, valueStr, timestampStr] = match;
  const labels: Record<string, string> = {};

  if (labelsStr) {
    const labelPairs = labelsStr.match(/(\w+)="([^"]+)"/g) || [];
    for (const pair of labelPairs) {
      const [key, value] = pair.split('=');
      labels[key] = value.replace(/"/g, '');
    }
  }

  return {
    metric,
    labels,
    value: parseFloat(valueStr),
    timestamp: parseInt(timestampStr),
  };
}

// Calculate Pearson correlation coefficient
function pearsonCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;

  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  return denominator === 0 ? 0 : numerator / denominator;
}

// Load and parse data
const dataPath = path.join(__dirname, '../testdata/comprehensive-2weeks.tsdump');
const fileContent = fs.readFileSync(dataPath, 'utf-8');
const lines = fileContent.split('\n').filter(l => l.trim());

console.log(`Parsing ${lines.length} lines...`);

const dataPoints = lines
  .map(parseLine)
  .filter((dp): dp is DataPoint => dp !== null);

console.log(`Parsed ${dataPoints.length} data points\n`);

// Group data by metric, node, endpoint
interface TimeSeriesData {
  timestamps: number[];
  values: number[];
}

const seriesMap = new Map<string, TimeSeriesData>();

for (const dp of dataPoints) {
  const labelParts = Object.entries(dp.labels)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join(',');
  const key = labelParts ? `${dp.metric}{${labelParts}}` : dp.metric;

  if (!seriesMap.has(key)) {
    seriesMap.set(key, { timestamps: [], values: [] });
  }

  const series = seriesMap.get(key)!;
  series.timestamps.push(dp.timestamp);
  series.values.push(dp.value);
}

console.log(`Found ${seriesMap.size} unique time series\n`);

// Helper to get series values aligned by timestamp
function alignSeries(series1: TimeSeriesData, series2: TimeSeriesData): [number[], number[]] {
  const map1 = new Map(series1.timestamps.map((t, i) => [t, series1.values[i]]));
  const map2 = new Map(series2.timestamps.map((t, i) => [t, series2.values[i]]));

  const commonTimestamps = series1.timestamps.filter(t => map2.has(t));

  const values1 = commonTimestamps.map(t => map1.get(t)!);
  const values2 = commonTimestamps.map(t => map2.get(t)!);

  return [values1, values2];
}

// Calculate correlations for node 1
console.log('=== CORRELATION ANALYSIS (Node 1) ===\n');

const node1QPS = seriesMap.get('requests_per_second{endpoint=/api/users,node=1}');
const node1CPU = seriesMap.get('cpu_usage{node=1,store=1}');
const node1Latency = seriesMap.get('latency_p99{endpoint=/api/users,node=1}');
const node1Memory = seriesMap.get('memory_usage{node=1}');

if (node1QPS && node1CPU) {
  const [qps, cpu] = alignSeries(node1QPS, node1CPU);
  const corr = pearsonCorrelation(qps, cpu);
  console.log(`QPS ↔ CPU:           r = ${corr.toFixed(3)} ${corr > 0.7 ? '✓ Strong' : '✗ Weak'}`);
}

if (node1QPS && node1Latency) {
  const [qps, latency] = alignSeries(node1QPS, node1Latency);
  const corr = pearsonCorrelation(qps, latency);
  console.log(`QPS ↔ Latency:       r = ${corr.toFixed(3)} ${corr > 0.7 ? '✓ Strong' : '✗ Weak'}`);
}

if (node1CPU && node1Latency) {
  const [cpu, latency] = alignSeries(node1CPU, node1Latency);
  const corr = pearsonCorrelation(cpu, latency);
  console.log(`CPU ↔ Latency:       r = ${corr.toFixed(3)} ${corr > 0.5 ? '✓ Moderate' : '✗ Weak'}`);
}

if (node1QPS && node1Memory) {
  const [qps, memory] = alignSeries(node1QPS, node1Memory);
  const corr = pearsonCorrelation(qps, memory);
  console.log(`QPS ↔ Memory:        r = ${corr.toFixed(3)} ${Math.abs(corr) < 0.3 ? '✓ Independent' : '✗ Too correlated'}`);
}

if (node1CPU && node1Memory) {
  const [cpu, memory] = alignSeries(node1CPU, node1Memory);
  const corr = pearsonCorrelation(cpu, memory);
  console.log(`CPU ↔ Memory:        r = ${corr.toFixed(3)} ${Math.abs(corr) < 0.3 ? '✓ Independent' : '✗ Too correlated'}`);
}

// Statistics
console.log('\n=== SUMMARY STATISTICS ===\n');

if (node1QPS) {
  const values = node1QPS.values;
  console.log('QPS (/api/users, node 1):');
  console.log(`  Min:    ${Math.min(...values).toFixed(1)}`);
  console.log(`  Max:    ${Math.max(...values).toFixed(1)}`);
  console.log(`  Mean:   ${(values.reduce((a, b) => a + b) / values.length).toFixed(1)}`);
  console.log(`  Points: ${values.length}`);
}

if (node1CPU) {
  const values = node1CPU.values;
  console.log('\nCPU (node 1):');
  console.log(`  Min:    ${Math.min(...values).toFixed(1)}%`);
  console.log(`  Max:    ${Math.max(...values).toFixed(1)}%`);
  console.log(`  Mean:   ${(values.reduce((a, b) => a + b) / values.length).toFixed(1)}%`);
  console.log(`  Points: ${values.length}`);
}

if (node1Latency) {
  const values = node1Latency.values;
  console.log('\nLatency P99 (/api/users, node 1):');
  console.log(`  Min:    ${(Math.min(...values) * 1000).toFixed(1)}ms`);
  console.log(`  Max:    ${(Math.max(...values) * 1000).toFixed(1)}ms`);
  console.log(`  Mean:   ${(values.reduce((a, b) => a + b) / values.length * 1000).toFixed(1)}ms`);
  console.log(`  Points: ${values.length}`);
}

if (node1Memory) {
  const values = node1Memory.values;
  const toGB = (bytes: number) => (bytes / (1024 ** 3)).toFixed(2);
  console.log('\nMemory (node 1):');
  console.log(`  Min:    ${toGB(Math.min(...values))} GB`);
  console.log(`  Max:    ${toGB(Math.max(...values))} GB`);
  console.log(`  Mean:   ${toGB(values.reduce((a, b) => a + b) / values.length)} GB`);
  console.log(`  Points: ${values.length}`);
}

// Time range
const allTimestamps = Array.from(seriesMap.values()).flatMap(s => s.timestamps);
const minT = Math.min(...allTimestamps);
const maxT = Math.max(...allTimestamps);

console.log('\n=== TIME RANGE ===\n');
console.log(`Start:    ${new Date(minT * 1000).toISOString()}`);
console.log(`End:      ${new Date(maxT * 1000).toISOString()}`);
console.log(`Duration: ${((maxT - minT) / 86400).toFixed(1)} days`);
console.log(`Points:   ${dataPoints.length.toLocaleString()}`);

console.log('\n✓ Validation complete!\n');
