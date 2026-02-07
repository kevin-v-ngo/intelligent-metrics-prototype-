# Comprehensive 2-Week Test Dataset

## Overview
This dataset contains 14 days of synthetic metrics data (96,768 data points) designed to test correlation detection and pattern analysis capabilities.

**File:** `comprehensive-2weeks.tsdump`

**Time Range:** 2 weeks (4,032 time points at 5-minute intervals)

**Nodes:** 3 (node 1, 2, 3)

**Endpoints:** 3 (/api/users, /api/orders, /api/products)

## Metrics

### 1. cpu_usage
- **Labels:** `{node="X", store="X"}`
- **Range:** 0-100 (percentage)
- **Description:** CPU utilization per node
- **Baseline:** Node 1: ~25%, Node 2: ~30%, Node 3: ~20%

### 2. memory_usage
- **Labels:** `{node="X"}`
- **Range:** 7-12 GB (in bytes)
- **Description:** Memory consumption per node
- **Baseline:** Node 1: 8GB, Node 2: 10GB, Node 3: 12GB

### 3. requests_per_second (QPS)
- **Labels:** `{node="X", endpoint="Y"}`
- **Range:** 100-5000 requests/second
- **Description:** Query rate per endpoint per node
- **Distribution:**
  - /api/users: 50% of traffic
  - /api/orders: 30% of traffic
  - /api/products: 20% of traffic

### 4. latency_p99
- **Labels:** `{node="X", endpoint="Y"}`
- **Range:** 0.001-0.5 seconds
- **Description:** 99th percentile latency per endpoint per node
- **Baseline:**
  - /api/users: ~20ms
  - /api/orders: ~50ms
  - /api/products: ~30ms

## Built-in Correlation Patterns

### Strong Correlations ⚡

#### 1. QPS → CPU (r ≈ 0.85)
**Relationship:** When queries per second increases, CPU usage increases proportionally
- **Mechanism:** More requests require more CPU cycles to process
- **Formula:** `CPU ≈ baseCPU + (QPS / 3000) * 60`
- **Test queries:**
  - "Show me QPS and CPU for all nodes"
  - "Are QPS and CPU correlated?"
  - "Graph only metrics that correlate with QPS"

#### 2. QPS → Latency (r ≈ 0.80)
**Relationship:** Higher QPS leads to higher latency (contention)
- **Mechanism:** More concurrent requests cause queueing and resource contention
- **Formula:** `Latency ≈ baseLatency * (1 + (QPS/1500)^1.5 * 0.5)`
- **Test queries:**
  - "Show me the relationship between QPS and latency"
  - "When latency spikes, what else spikes?"
  - "Graph correlated metrics for /api/users endpoint"

#### 3. CPU → Latency (r ≈ 0.65)
**Relationship:** Higher CPU usage causes slower response times
- **Mechanism:** CPU saturation slows down request processing
- **Formula:** `Latency ≈ baseLatency * (1 + (CPU/50)^2 * 0.3)`
- **Test queries:**
  - "Do CPU and latency move together?"
  - "Show me all metrics that correlate with CPU"

### Temporal Patterns 📅

#### 4. Daily Cycle
**Pattern:** Higher load during business hours (9am-5pm)
- **Peak:** ~1pm (lunch hour traffic)
- **Off-hours:** 70% reduction in all metrics
- **Test queries:**
  - "Show me the daily pattern for QPS"
  - "What time of day has the highest load?"
  - "Compare business hours vs off-hours"

#### 5. Weekly Cycle
**Pattern:** Weekend traffic is 50% of weekday traffic
- **Weekdays:** Normal load
- **Weekends:** Reduced to 50%
- **Test queries:**
  - "Compare weekday vs weekend traffic"
  - "Show me weekly patterns"
  - "Is there a difference between Saturday and Tuesday?"

### Anomaly Events 🚨

#### Event 1: Day 2, 2pm-4pm (2-hour incident)
**Impact:** All metrics spike to 3.5x normal levels
- QPS: 1200 → 4200/sec
- CPU: 45% → 90%
- Latency: 50ms → 175ms
- Memory: slight temporary increase

#### Event 2: Day 5, 10am-11am (1-hour spike)
**Impact:** Sharp spike, faster recovery

#### Event 3: Day 9, 4pm-7pm (3-hour degradation)
**Impact:** Sustained high load, longest duration

#### Event 4: Day 12, 11am-12:30pm (1.5-hour event)
**Impact:** Medium severity spike

**Test queries:**
- "Find anomalies in the data"
- "Show me when all metrics spiked together"
- "What happened on day 9?"
- "Identify performance incidents"

### Independent Patterns 🔄

#### 6. Memory Growth
**Pattern:** Gradual growth with periodic GC cycles
- **Growth rate:** 1% per day
- **GC events:** Every 3 days (15% memory drop)
- **Correlation:** Weak correlation with other metrics (anomalies only)
- **Test queries:**
  - "Show me memory over time"
  - "Does memory correlate with QPS?"
  - "When does garbage collection happen?"

## Example Test Queries

### Correlation Detection
```
1. "What metrics are correlated with each other?"
2. "Show me only metrics that move together"
3. "Graph QPS, CPU, and latency - are they related?"
4. "Which metrics have the strongest correlation?"
5. "Find metrics that don't correlate with anything"
6. "Show me independent metrics"
```

### Pattern Analysis
```
7. "What patterns do you see in the data?"
8. "Show me daily load patterns"
9. "Compare weekdays vs weekends"
10. "What time of day has peak load?"
```

### Anomaly Detection
```
11. "Find unusual spikes in the data"
12. "Show me when all metrics spiked together"
13. "Identify performance incidents"
14. "What happened around day 5?"
15. "Show me the biggest anomaly"
```

### Multi-Metric Analysis
```
16. "When QPS increases, what else increases?"
17. "Show me node 1 QPS, CPU, and latency on the same chart"
18. "Graph only correlated metrics for endpoint /api/users"
19. "Compare all nodes during the spike on day 2"
20. "Show me the relationship between load and performance"
```

### Node Comparison
```
21. "Compare CPU across all nodes"
22. "Which node has the highest latency?"
23. "Show me QPS for all nodes"
24. "Is node 2 performing differently than the others?"
```

### Endpoint Analysis
```
25. "Compare latency across all endpoints"
26. "Which endpoint is slowest?"
27. "Show me QPS distribution across endpoints"
28. "Is /api/orders correlating with /api/users?"
```

## Expected AI Agent Capabilities

### Automatic Correlation Detection
The AI should be able to:
- Identify strong positive correlations (QPS↔CPU, QPS↔Latency, CPU↔Latency)
- Recognize temporal patterns (daily, weekly cycles)
- Detect synchronized anomaly events
- Distinguish independent metrics (memory) from correlated ones
- Filter and graph only correlated metrics when asked

### Visual Correlation Presentation
When asked to "graph only correlated metrics", the agent should:
- Calculate or infer correlation coefficients
- Group metrics by correlation strength
- Create separate charts for uncorrelated metrics
- Provide explanatory text about why metrics correlate

### Anomaly Highlighting
The agent should:
- Detect time windows where multiple metrics spike simultaneously
- Quantify the severity of anomalies
- Explain the impact across correlated metrics
- Suggest time ranges to zoom into

## Data Generation Details

**Script:** `/server/scripts/generate-test-data.ts`

**Key Parameters:**
- Interval: 5 minutes
- Duration: 14 days (2 weeks)
- Total points: 96,768
- Metrics: 4 types
- Series: 24 total (4 metrics × varying label combinations)

**Noise Levels:**
- QPS: ±10% random variation
- CPU: ±5% random variation
- Latency: ±10ms random variation
- Memory: ±2% random variation

**Realism Features:**
- Clamping: CPU capped at 0-100%
- Minimum latency: 1ms floor
- Smooth transitions: No instantaneous jumps
- Node variance: Different baseline values per node
- Endpoint variance: Different latency characteristics

## Usage

1. **Load the dataset:**
   ```bash
   # Upload via UI at http://localhost:3000
   # Or via API:
   curl -F "file=@testdata/comprehensive-2weeks.tsdump" http://localhost:3001/api/tsdump
   ```

2. **Ask correlation questions:**
   - Start with broad questions: "What metrics correlate?"
   - Narrow down: "Show me QPS and CPU for node 1"
   - Request specific visualizations: "Graph only correlated metrics"

3. **Test pattern detection:**
   - Daily patterns: "Show me load during business hours"
   - Weekly patterns: "Compare weekdays and weekends"
   - Anomalies: "Find performance incidents"

4. **Validate AI understanding:**
   - Ask follow-up questions about correlations
   - Request explanations: "Why do QPS and CPU correlate?"
   - Test edge cases: "Does memory correlate with QPS?"

## Extending the Dataset

To modify the patterns, edit `generate-test-data.ts`:

- **Add more nodes:** Update `NODES` array
- **Change time range:** Modify `DURATION` constant
- **Adjust correlations:** Change formulas in `generateCPU()`, `generateLatency()`
- **Add metrics:** Create new generator functions
- **Modify anomalies:** Update `anomalyEvent()` function
- **Change patterns:** Adjust `dailyPattern()`, `weeklyPattern()`

## Visualization Recommendations

### Best Chart Combinations

**Chart 1: Load Correlation**
- QPS (all nodes)
- CPU (all nodes)
- Shows: Strong positive correlation

**Chart 2: Performance Impact**
- QPS (by endpoint)
- Latency P99 (by endpoint)
- Shows: How load affects response time

**Chart 3: Resource Utilization**
- CPU (all nodes)
- Memory (all nodes)
- Shows: Independent patterns (CPU spiky, memory gradual)

**Chart 4: Anomaly Deep Dive**
- Time range: Day 2, 1pm-5pm
- All metrics for node 1
- Shows: Synchronized spike event

## Technical Notes

- **File format:** Prometheus text format (compatible with CockroachDB tsdump)
- **Encoding:** UTF-8 text
- **Size:** ~7-8 MB uncompressed
- **Compression:** Can be gzipped for faster uploads
- **Parsing time:** ~1-2 seconds for full dataset
- **Memory footprint:** ~50 MB in-memory storage

## Success Criteria

The AI agent successfully handles this dataset if it can:

1. ✅ Identify and explain the QPS→CPU correlation
2. ✅ Detect the 4 anomaly events without being told
3. ✅ Recognize daily and weekly patterns
4. ✅ Filter graphs to show only correlated metrics when requested
5. ✅ Distinguish memory's independent behavior from correlated metrics
6. ✅ Provide actionable insights about the performance incidents
7. ✅ Generate appropriate visualizations for correlation analysis

---

Generated: 2026-02-07
Dataset version: 1.0
