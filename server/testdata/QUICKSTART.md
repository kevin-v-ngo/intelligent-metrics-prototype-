# Quick Start: Testing Correlation Detection

## 🚀 Load the Dataset

1. Start the application:
   ```bash
   # Terminal 1 - Backend
   cd server && npm run dev

   # Terminal 2 - Frontend
   cd web && npm run dev
   ```

2. Open http://localhost:3000

3. Upload the test file:
   - Click "Upload tsdump file"
   - Select: `server/testdata/comprehensive-2weeks.tsdump`
   - Wait for parsing (~1-2 seconds)

## ✅ Verified Correlations

The validation script confirms these correlations exist in the data:

| Metric Pair | Correlation | Strength | Expected |
|------------|-------------|----------|----------|
| QPS ↔ CPU | r = 0.966 | Very Strong ✓ | Strong positive |
| QPS ↔ Latency | r = 0.654 | Moderate ✓ | Strong positive |
| CPU ↔ Latency | r = 0.639 | Moderate ✓ | Moderate positive |
| QPS ↔ Memory | r = -0.251 | Independent ✓ | Weak/none |
| CPU ↔ Memory | r = -0.252 | Independent ✓ | Weak/none |

## 🎯 Test Questions

### Phase 1: Basic Correlation Detection
Start with these to test if the AI can identify correlations:

```
1. "What metrics are correlated with each other?"
2. "Show me QPS and CPU for all nodes"
3. "Are QPS and CPU related?"
4. "Graph only metrics that correlate with one another"
```

**Expected:** AI should identify QPS-CPU-Latency as strongly correlated, Memory as independent.

### Phase 2: Specific Correlation Analysis
Test deeper understanding:

```
5. "Show me the relationship between QPS and latency"
6. "When CPU increases, what else increases?"
7. "Does memory correlate with QPS?"
8. "Find all metrics that move together"
```

**Expected:** AI should create charts showing the relationships and explain causality.

### Phase 3: Pattern Detection
Test temporal pattern recognition:

```
9. "Show me daily load patterns"
10. "Compare weekdays vs weekends"
11. "What time of day has peak load?"
12. "Are there any weekly patterns?"
```

**Expected:** AI should identify 9am-5pm business hours pattern and weekend reduction.

### Phase 4: Anomaly Detection
Test synchronized event detection:

```
13. "Find unusual spikes in the data"
14. "Show me when all metrics spiked together"
15. "What happened around day 2?"
16. "Identify performance incidents"
```

**Expected:** AI should find the 4 anomaly events (days 2, 5, 9, 12) where QPS, CPU, and Latency spike together.

### Phase 5: Advanced Filtering
Test the key feature - graphing only correlated metrics:

```
17. "Graph only correlated metrics"
18. "Show me metrics that don't correlate with anything"
19. "Display only related metrics for node 1"
20. "Create charts with only positively correlated metrics"
```

**Expected:** AI should separate charts - one for QPS/CPU/Latency, another for Memory.

## 📊 What Good Results Look Like

### Example 1: "Show me QPS and CPU for all nodes"
**Expected response:**
- 1 chart with 6 lines (3 nodes × 2 metrics)
- Clear visual correlation (lines move together)
- Explanation: "QPS and CPU show strong positive correlation..."

### Example 2: "Graph only correlated metrics"
**Expected response:**
- Chart 1: QPS, CPU, Latency (all nodes) - "These metrics are strongly correlated"
- Chart 2: Memory (all nodes) - "Memory shows independent behavior"
- Explanation of why they're grouped this way

### Example 3: "Find performance incidents"
**Expected response:**
- Identification of 4 time windows
- Charts showing synchronized spikes
- Quantification: "QPS increased 250%, CPU reached 90%, latency spiked to 150ms"

## 🔍 Validation Checklist

After testing, verify the AI can:

- [ ] Identify QPS-CPU strong correlation (r ≈ 0.97)
- [ ] Identify QPS-Latency moderate correlation (r ≈ 0.65)
- [ ] Recognize Memory as independent from load metrics
- [ ] Detect 4 anomaly events (days 2, 5, 9, 12)
- [ ] Recognize daily pattern (9am-5pm peaks)
- [ ] Recognize weekly pattern (weekend reduction)
- [ ] Create separate charts for correlated vs uncorrelated metrics
- [ ] Explain WHY metrics correlate (causality reasoning)

## 📈 Dataset Stats

- **Data points:** 96,768
- **Time series:** 24 unique
- **Duration:** 14 days
- **Interval:** 5 minutes
- **Nodes:** 3
- **Endpoints:** 3
- **Metrics:** 4 types

### Per-Metric Stats (Node 1)

**QPS (/api/users):**
- Range: 81 - 2,854 req/sec
- Mean: 344 req/sec

**CPU:**
- Range: 23% - 100%
- Mean: 39%

**Latency P99:**
- Range: 12ms - 73ms
- Mean: 26ms

**Memory:**
- Range: 4.0 GB - 9.3 GB
- Mean: 8.5 GB

## 🐛 Troubleshooting

**Q: AI doesn't detect correlations**
- Check that it has access to all metrics in the prompt
- Try more explicit questions: "Calculate correlation between QPS and CPU"
- Verify the fuzzy matching is working correctly

**Q: Charts are too crowded**
- Ask for specific time ranges: "Show me day 2, 1pm-5pm"
- Request specific nodes: "Graph only node 1"
- Use filtering: "Show top 3 correlated metrics"

**Q: No anomaly detection**
- Try different phrasings: "spikes", "incidents", "unusual patterns", "outliers"
- Give hints: "What happened on day 9?"
- Request specific comparisons: "Compare normal load vs peak load"

## 🎓 Learning Outcomes

After testing with this dataset, you'll know if the AI can:

1. **Statistical Understanding:** Recognize correlation patterns in time series data
2. **Causal Reasoning:** Explain WHY metrics correlate (load causes CPU, CPU causes latency)
3. **Pattern Recognition:** Detect temporal patterns (daily, weekly cycles)
4. **Anomaly Detection:** Find synchronized events across multiple metrics
5. **Smart Filtering:** Group and display only related metrics when asked
6. **Insight Generation:** Provide actionable analysis beyond just plotting data

## 🔧 Customization

To modify the test data, edit `server/scripts/generate-test-data.ts`:

**Add more anomalies:**
```typescript
const anomalies = [
  { day: 2, hour: 14, duration: 2 },
  { day: 5, hour: 10, duration: 1 },
  // Add your own:
  { day: 7, hour: 9, duration: 0.5 },
];
```

**Change correlation strength:**
```typescript
// Weaken QPS→CPU correlation
const qpsCPU = (qps / 3000) * 40; // Was 60
```

**Adjust time range:**
```typescript
const DURATION = 30 * 24 * 60 * 60; // 30 days instead of 14
```

Then regenerate:
```bash
cd server && npx tsx scripts/generate-test-data.ts
```

---

**Ready to test?** Start with question #1 and work through the phases!
