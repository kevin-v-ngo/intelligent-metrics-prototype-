import express from 'express';
import { tsdumpStore } from '../store/tsdumpStore.js';

const router = express.Router();

router.get('/', (req, res) => {
  const db = tsdumpStore.getDB();

  if (!db) {
    return res.status(400).json({ error: 'No dataset loaded' });
  }

  const metric = req.query.metric as string;
  const limit = parseInt((req.query.limit as string) || '200', 10);

  if (!metric) {
    return res.status(400).json({ error: 'Missing metric parameter' });
  }

  const seriesKeys = db.metricsIndex[metric];
  if (!seriesKeys) {
    return res.status(404).json({ error: `Metric not found: ${metric}` });
  }

  // Get all series for this metric
  const metricSeries = db.series.filter((s) => s.metric === metric);

  // Build preview response
  const seriesPreview = metricSeries.map((s) => ({
    labels: s.labels,
    pointsPreview: s.points.slice(0, limit),
  }));

  res.json({
    metric,
    series: seriesPreview,
  });
});

export { router as previewRouter };
