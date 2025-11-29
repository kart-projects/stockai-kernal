import { Router, Request, Response } from 'express';
import type { Router as RouterType } from 'express';
import { getStockQuote } from '../services/stockData.js';

const cryptoRouter: RouterType = Router();

// GET /api/v1/crypto/:symbol
cryptoRouter.get('/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const upperSymbol = symbol.toUpperCase();

    // Yahoo Finance uses format like BTC-USD for crypto
    const yahooSymbol = upperSymbol.includes('-') ? upperSymbol : `${upperSymbol}-USD`;

    const quote = await getStockQuote(yahooSymbol);

    res.json({
      success: true,
      data: {
        symbol: upperSymbol,
        price: quote.price,
        change24h: quote.changePercent,
        volume: quote.volume,
        marketCap: quote.marketCap,
        high24h: quote.dayHigh,
        low24h: quote.dayLow,
        timestamp: Date.now(),
      },
    });
  } catch (error) {
    console.error('Crypto fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch crypto data',
    });
  }
});

export { cryptoRouter };
