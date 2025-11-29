import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { analyzeWithAllModels } from '../services/analysis.js';
import { getStockData } from '../services/stockData.js';

const analysisRouter: RouterType = Router();

// POST /api/v1/analysis/:symbol - Run AI analysis
analysisRouter.post('/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const upperSymbol = symbol.toUpperCase();

    // Fetch stock data for analysis
    const stockData = await getStockData(upperSymbol);

    // Run multi-model AI analysis (returns ConsensusResult)
    const result = await analyzeWithAllModels(stockData);

    res.json({
      success: true,
      data: {
        symbol: upperSymbol,
        ...result,
      },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to run analysis',
    });
  }
});

// GET /api/v1/analysis/:symbol - Get cached analysis
analysisRouter.get('/:symbol', async (_req: Request, res: Response) => {
  try {
    // TODO: Implement cached analysis fetch from database
    // For now, return null (no cached analysis)
    res.json({
      success: true,
      data: null,
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get analysis',
    });
  }
});

export { analysisRouter };
