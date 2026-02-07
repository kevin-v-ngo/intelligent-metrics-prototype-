import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generates comprehensive test data with correlated metrics over 2 weeks
 *
 * Metrics:
 * - cpu_usage: CPU utilization percentage (0-100)
 * - memory_usage: Memory in bytes
 * - qps: Queries per second
 * - latency_p99: 99th percentile latency in seconds
 *
 * Correlation patterns:
 * 1. QPS ↑ → CPU ↑ (strong positive correlation)
 * 2. QPS ↑ → Latency ↑ (strong positive correlation)
 * 3. CPU ↑ → Latency ↑ (moderate positive correlation)
 * 4. Memory: gradual growth with periodic cleanup events
 * 5. Daily patterns: higher load during business hours (9am-5pm)
 * 6. Weekly patterns: lower load on weekends
 * 7. Anomaly events: synchronized spikes across all metrics
 */

interface DataPoint {
  metric: string;
  labels: Record<string, string>;
  value: number;
  timestamp: number;
}

// Configuration
const NODES = ['1', '2', '3'];
const ENDPOINTS = ['/api/users', '/api/orders', '/api/products'];
const START_TIME = Math.floor(Date.now() / 1000) - (14 * 24 * 60 * 60); // 2 weeks ago
const INTERVAL = 5 * 60; // 5 minutes
const DURATION = 14 * 24 * 60 * 60; // 14 days in seconds
const POINTS_COUNT = Math.floor(DURATION / INTERVAL);

// Helper functions
function randomNoise(amplitude: number): number {
  return (Math.random() - 0.5) * 2 * amplitude;
}

function dailyPattern(timestamp: number): number {
  const date = new Date(timestamp * 1000);
  const hour = date.getHours();

  // Business hours pattern: 9am-5pm has higher load
  if (hour >= 9 && hour <= 17) {
    return 1.0 + Math.sin((hour - 9) / 8 * Math.PI) * 0.3; // Peak at 1pm
  }
  return 0.3; // Off-hours baseline
}

function weeklyPattern(timestamp: number): number {
  const date = new Date(timestamp * 1000);
  const day = date.getDay();

  // Weekend has lower load
  if (day === 0 || day === 6) {
    return 0.5;
  }
  return 1.0;
}

function anomalyEvent(timestamp: number): number {
  const date = new Date(timestamp * 1000);
  const dayOfStudy = Math.floor((timestamp - START_TIME) / (24 * 60 * 60));

  // Create anomaly spikes on specific days at specific hours
  const anomalies = [
    { day: 2, hour: 14, duration: 2 }, // Day 2, 2pm, 2 hours
    { day: 5, hour: 10, duration: 1 }, // Day 5, 10am, 1 hour
    { day: 9, hour: 16, duration: 3 }, // Day 9, 4pm, 3 hours
    { day: 12, hour: 11, duration: 1.5 }, // Day 12, 11am, 1.5 hours
  ];

  const hour = date.getHours();
  const minute = date.getMinutes();
  const hourDecimal = hour + minute / 60;

  for (const anomaly of anomalies) {
    if (dayOfStudy === anomaly.day) {
      if (hourDecimal >= anomaly.hour && hourDecimal < anomaly.hour + anomaly.duration) {
        // Spike intensity increases towards middle of event
        const progress = (hourDecimal - anomaly.hour) / anomaly.duration;
        const intensity = Math.sin(progress * Math.PI); // Bell curve
        return 1.0 + intensity * 2.5; // Up to 3.5x multiplier
      }
    }
  }

  return 1.0;
}

function generateBaseQPS(timestamp: number, node: string): number {
  // Base QPS varies by node
  const baseQPS = {
    '1': 1200,
    '2': 1400,
    '3': 1000,
  }[node] || 1200;

  const daily = dailyPattern(timestamp);
  const weekly = weeklyPattern(timestamp);
  const anomaly = anomalyEvent(timestamp);
  const noise = 1 + randomNoise(0.1);

  return baseQPS * daily * weekly * anomaly * noise;
}

function generateCPU(qps: number, node: string): number {
  // CPU correlates strongly with QPS
  // Base CPU when idle
  const baseCPU = {
    '1': 25,
    '2': 30,
    '3': 20,
  }[node] || 25;

  // QPS-driven component (normalized to typical max QPS of ~3000)
  const qpsCPU = (qps / 3000) * 60;

  const cpu = baseCPU + qpsCPU + randomNoise(5);
  return Math.max(0, Math.min(100, cpu)); // Clamp to 0-100
}

function generateMemory(timestamp: number, node: string, baseMemory: number): number {
  // Memory grows gradually over time with periodic GC events
  const dayOfStudy = (timestamp - START_TIME) / (24 * 60 * 60);

  // Gradual growth: 1% per day
  const growth = baseMemory * (1 + dayOfStudy * 0.01);

  // GC events: every 3 days, memory drops back
  const gcCycle = dayOfStudy % 3;
  const gcEffect = gcCycle < 0.1 ? 0.85 : 1.0; // 15% drop during GC

  // Anomaly events cause temporary memory spikes
  const anomaly = anomalyEvent(timestamp);
  const anomalyMemory = anomaly > 1.5 ? anomaly * 0.3 : 1.0;

  const noise = 1 + randomNoise(0.02);

  return growth * gcEffect * anomalyMemory * noise;
}

function generateLatency(qps: number, cpu: number, endpoint: string): number {
  // Latency correlates with both QPS and CPU
  // Base latency varies by endpoint
  const baseLatency = {
    '/api/users': 0.02,
    '/api/orders': 0.05,
    '/api/products': 0.03,
  }[endpoint] || 0.03;

  // QPS effect: more queries = more contention
  const qpsEffect = Math.pow(qps / 1500, 1.5);

  // CPU effect: higher CPU = slower processing
  const cpuEffect = Math.pow(cpu / 50, 2);

  const latency = baseLatency * (1 + qpsEffect * 0.5 + cpuEffect * 0.3) + randomNoise(0.01);

  return Math.max(0.001, latency); // Minimum 1ms
}

// Generate data
const dataPoints: DataPoint[] = [];

// Track memory baseline for each node
const baseMemory: Record<string, number> = {
  '1': 8 * 1024 * 1024 * 1024, // 8GB
  '2': 10 * 1024 * 1024 * 1024, // 10GB
  '3': 12 * 1024 * 1024 * 1024, // 12GB
};

console.log(`Generating ${POINTS_COUNT} time points over ${DURATION / 86400} days...`);
console.log(`Start: ${new Date(START_TIME * 1000).toISOString()}`);
console.log(`End: ${new Date((START_TIME + DURATION) * 1000).toISOString()}`);

for (let i = 0; i < POINTS_COUNT; i++) {
  const timestamp = START_TIME + i * INTERVAL;

  if (i % 1000 === 0) {
    console.log(`Progress: ${((i / POINTS_COUNT) * 100).toFixed(1)}%`);
  }

  for (const node of NODES) {
    // Generate QPS per node (aggregate across all endpoints)
    const totalQPS = generateBaseQPS(timestamp, node);

    // Distribute QPS across endpoints
    const endpointQPS: Record<string, number> = {
      '/api/users': totalQPS * 0.5,
      '/api/orders': totalQPS * 0.3,
      '/api/products': totalQPS * 0.2,
    };

    // CPU correlates with total QPS on the node
    const cpu = generateCPU(totalQPS, node);

    // Memory grows independently
    const memory = generateMemory(timestamp, node, baseMemory[node]);

    // Add CPU metric
    dataPoints.push({
      metric: 'cpu_usage',
      labels: { node, store: node },
      value: cpu,
      timestamp,
    });

    // Add Memory metric
    dataPoints.push({
      metric: 'memory_usage',
      labels: { node },
      value: memory,
      timestamp,
    });

    // Add QPS per endpoint
    for (const endpoint of ENDPOINTS) {
      const qps = endpointQPS[endpoint];

      dataPoints.push({
        metric: 'requests_per_second',
        labels: { node, endpoint },
        value: qps,
        timestamp,
      });

      // Latency correlates with QPS and CPU
      const latency = generateLatency(qps, cpu, endpoint);

      dataPoints.push({
        metric: 'latency_p99',
        labels: { node, endpoint },
        value: latency,
        timestamp,
      });
    }
  }
}

console.log(`Generated ${dataPoints.length} total data points`);

// Format data as Prometheus text format
function formatDataPoint(dp: DataPoint): string {
  const labelPairs = Object.entries(dp.labels)
    .map(([k, v]) => `${k}="${v}"`)
    .join(',');

  const labelsStr = labelPairs ? `{${labelPairs}}` : '';

  return `${dp.metric}${labelsStr} ${dp.value} ${dp.timestamp}`;
}

const outputLines = dataPoints.map(formatDataPoint);
const outputPath = path.join(__dirname, '../testdata/comprehensive-2weeks.tsdump');

fs.writeFileSync(outputPath, outputLines.join('\n'));

console.log(`\n✓ Test data written to: ${outputPath}`);
console.log(`\nDataset summary:`);
console.log(`- Time range: ${DURATION / 86400} days`);
console.log(`- Interval: ${INTERVAL / 60} minutes`);
console.log(`- Nodes: ${NODES.length}`);
console.log(`- Endpoints: ${ENDPOINTS.length}`);
console.log(`- Total data points: ${dataPoints.length.toLocaleString()}`);
console.log(`- Metrics: cpu_usage, memory_usage, requests_per_second, latency_p99`);
console.log(`\nCorrelation patterns:`);
console.log(`  1. QPS ↑ → CPU ↑ (strong positive)`);
console.log(`  2. QPS ↑ → Latency ↑ (strong positive)`);
console.log(`  3. CPU ↑ → Latency ↑ (moderate positive)`);
console.log(`  4. Daily pattern: higher load 9am-5pm`);
console.log(`  5. Weekly pattern: lower load on weekends`);
console.log(`  6. Anomaly events on days 2, 5, 9, 12`);
console.log(`  7. Memory: gradual growth with GC cycles every 3 days`);
