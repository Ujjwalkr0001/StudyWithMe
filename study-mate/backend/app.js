import express from 'express';
import cors from 'cors';
import studyRoutes from './routes/studyRoutes.js';

export const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/study', studyRoutes);
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({ error: 'Invalid JSON request.' });
  }
  res.status(error.status || 500).json({ error: error.status ? error.message : 'Unexpected server error.' });
});
