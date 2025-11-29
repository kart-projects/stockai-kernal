import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { stocksRouter } from './stocks.js';
import { analysisRouter } from './analysis.js';
import { cryptoRouter } from './crypto.js';

const router: RouterType = Router();

// Mount route modules
router.use('/stocks', stocksRouter);
router.use('/analysis', analysisRouter);
router.use('/crypto', cryptoRouter);

// API info
router.get('/', (_req, res) => {
  res.json({
    name: 'StockAI Pro API',
    version: '1.0.0',
    endpoints: {
      stocks: '/api/v1/stocks',
      analysis: '/api/v1/analysis',
      crypto: '/api/v1/crypto',
      health: '/health',
    },
  });
});

export { router };
