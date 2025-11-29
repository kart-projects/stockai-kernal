import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import {
  getStockQuote,
  searchStocks,
  getPriceHistory,
  calculateTechnicalIndicators,
} from '../services/stockData.js';

type HistoryPeriod = '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y';
const validPeriods: HistoryPeriod[] = ['1d', '5d', '1mo', '3mo', '6mo', '1y', '5y'];

const stocksRouter: RouterType = Router();

// GET /api/v1/stocks/search?q=
stocksRouter.get('/search', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query || query.length < 1) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter "q" is required',
      });
    }

    const results = await searchStocks(query);
    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Stock search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search stocks',
    });
  }
});

// GET /api/v1/stocks/:symbol
stocksRouter.get('/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const upperSymbol = symbol.toUpperCase();

    // Fetch quote and 1 year of price history for technical indicators
    const [quote, priceHistory] = await Promise.all([
      getStockQuote(upperSymbol),
      getPriceHistory(upperSymbol, '1y'),
    ]);

    const technicals = calculateTechnicalIndicators(priceHistory);

    res.json({
      success: true,
      data: {
        symbol: upperSymbol,
        quote,
        technicals,
      },
    });
  } catch (error) {
    console.error('Stock fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stock data',
    });
  }
});

// GET /api/v1/stocks/:symbol/history
stocksRouter.get('/:symbol/history', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const periodParam = (req.query.period as string) || '1y';
    const upperSymbol = symbol.toUpperCase();

    // Validate period
    const period: HistoryPeriod = validPeriods.includes(periodParam as HistoryPeriod)
      ? (periodParam as HistoryPeriod)
      : '1y';

    const history = await getPriceHistory(upperSymbol, period);

    res.json({
      success: true,
      data: {
        symbol: upperSymbol,
        period,
        history,
      },
    });
  } catch (error) {
    console.error('Stock history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stock history',
    });
  }
});

export { stocksRouter };
