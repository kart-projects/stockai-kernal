// Stock types
export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  pe: number | null;
  high52w: number;
  low52w: number;
  open: number;
  previousClose: number;
  dayHigh: number;
  dayLow: number;
}

export interface PriceHistory {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi: number | null;
  ma50: number | null;
  ma200: number | null;
  macd: number | null;
  macdSignal: number | null;
  macdHistogram: number | null;
}

export interface StockNews {
  headline: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
}

export interface StockData {
  quote: StockQuote;
  priceHistory: PriceHistory[];
  technicalIndicators: TechnicalIndicators;
  news: StockNews[];
}

// Analysis types
export type Rating = 'BUY' | 'SELL' | 'HOLD';

export interface ModelResponse {
  modelId: string;
  modelName: string;
  rating: Rating;
  confidence: number;
  reasoning: string;
  processingTimeMs: number;
}

export interface ConsensusResult {
  responses: ModelResponse[];
  consensus: Rating | null;
  avgConfidence: number;
  hasConsensus: boolean;
  modelsUsed: number;
  timestamp: string;
}

// Search types
export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
}
