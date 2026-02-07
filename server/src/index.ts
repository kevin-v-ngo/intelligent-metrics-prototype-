import express from 'express';
import cors from 'cors';
import { tsdumpRouter } from './routes/tsdump.js';
import { metricsRouter } from './routes/metrics.js';
import { previewRouter } from './routes/preview.js';
import { askRouter } from './routes/ask.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'tsdump-agent-server' });
});

// API routes
app.use('/api/tsdump', tsdumpRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/preview', previewRouter);
app.use('/api/ask', askRouter);

// Error handler
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: err.message,
    });
  }
);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`OpenAI API key: ${process.env.OPENAI_API_KEY ? 'Set' : 'Not set'}`);
});
