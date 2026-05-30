import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { initializeDatabase } from './db';
import blocksRouter from './routes/blocks';
import logsRouter from './routes/logs';
import presetsRouter from './routes/presets';
import kimiRouter from './routes/kimi';
import vcotRouter from './routes/vcot';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // In production, restrict to your domain
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// API Secret middleware for sensitive routes
const requireSecret = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const secret = req.headers['x-api-secret'] || req.query.secret;
  if (secret !== process.env.API_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '8.0.0', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/blocks', requireSecret, blocksRouter);
app.use('/api/logs', requireSecret, logsRouter);
app.use('/api/presets', requireSecret, presetsRouter);
app.use('/api/kimi', requireSecret, kimiRouter);
app.use('/api/vcot', requireSecret, vcotRouter);

// Public: translate endpoint (no secret needed for basic usage)
app.use('/api/translate', kimiRouter);

// Initialize database
initializeDatabase();

app.listen(PORT, () => {
  console.log(`Visual Lab PRO Backend v8 running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
