import express from 'express';
import { tsdumpStore } from '../store/tsdumpStore.js';

const router = express.Router();

router.get('/', (req, res) => {
  const db = tsdumpStore.getDB();

  if (!db) {
    return res.status(400).json({ error: 'No dataset loaded' });
  }

  // Build metrics list with series counts
  const metrics = Object.entries(db.metricsIndex).map(([name, seriesKeys]) => ({
    name,
    seriesCount: seriesKeys.length,
  }));

  // Sort by seriesCount desc, then name asc
  metrics.sort((a, b) => {
    if (b.seriesCount !== a.seriesCount) {
      return b.seriesCount - a.seriesCount;
    }
    return a.name.localeCompare(b.name);
  });

  res.json({ metrics });
});

export { router as metricsRouter };
