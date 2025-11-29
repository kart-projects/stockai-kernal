import type { StockQuote, PriceHistory, TechnicalIndicators, SearchResult } from '../types.js';
import type { FetchFn } from '../client.js';

export interface StockData {
  symbol: string;
  quote: StockQuote | null;
  technicals: TechnicalIndicators | null;
}

export interface StockHistoryData {
  symbol: string;
  period: string;
  history: PriceHistory[];
}

export interface GetHistoryOptions {
  period?: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '2y' | '5y';
}

export class StocksResource {
  constructor(private fetchFn: FetchFn) {}

  /**
   * Get stock quote and technical indicators
   */
  async get(symbol: string): Promise<StockData> {
    const json = await this.fetchFn<StockData>(`/stocks/${encodeURIComponent(symbol)}`);

    if (!json.success) {
      throw new Error(json.error || 'Failed to fetch stock data');
    }

    return json.data;
  }

  /**
   * Search for stocks by query
   */
  async search(query: string): Promise<SearchResult[]> {
    const json = await this.fetchFn<SearchResult[]>(`/stocks/search?q=${encodeURIComponent(query)}`);

    if (!json.success) {
      throw new Error(json.error || 'Failed to search stocks');
    }

    return json.data;
  }

  /**
   * Get price history for a stock
   */
  async getHistory(symbol: string, options: GetHistoryOptions = {}): Promise<StockHistoryData> {
    const period = options.period || '1y';
    const json = await this.fetchFn<StockHistoryData>(`/stocks/${encodeURIComponent(symbol)}/history?period=${period}`);

    if (!json.success) {
      throw new Error(json.error || 'Failed to fetch stock history');
    }

    return json.data;
  }
}
