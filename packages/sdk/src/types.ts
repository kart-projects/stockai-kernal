// Stock types
export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  pe: number | null;
  week52High: number;
  week52Low: number;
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
  rsi: number;
  ma50: number;
  ma200: number;
  macdLine: number;
  macdSignal: number;
  macdHistogram: number;
  macdTrend: 'bullish' | 'bearish';
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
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

export interface AnalysisResult {
  symbol: string;
  name: string;
  price: number;
  responses: ModelResponse[];
  consensus: Rating | null;
  avgConfidence: number;
  hasConsensus: boolean;
  modelsUsed: number;
  timestamp: string;
}

// Crypto types
export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  timestamp: number;
}

// Alert types
export type AlertType = 'CONSENSUS_BUY' | 'CONSENSUS_SELL';
export type AlertFrequency = 'IMMEDIATE' | 'DAILY_DIGEST';

export interface Alert {
  id: string;
  symbol: string;
  type: AlertType;
  message: string;
  createdAt: string;
  emailSent: boolean;
}

export interface UserPreferences {
  emailAlerts: boolean;
  minConsensusModels: number;
  minConfidenceScore: number;
  alertFrequency: AlertFrequency;
}

export interface CreateAlertRequest {
  symbol: string;
  type: AlertType;
}

// Watchlist types
export interface WatchlistItem {
  symbol: string;
  addedAt: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

// Client configuration
export interface StockAIClientConfig {
  baseUrl: string;
  apiKey?: string;
  timeout?: number;
}
