// Main client
export { StockAIClient, type FetchFn } from './client.js';

// All types
export * from './types.js';

// Resource classes (for advanced use cases)
export { StocksResource } from './resources/stocks.js';
export { AnalysisResource } from './resources/analysis.js';
export { CryptoResource } from './resources/crypto.js';
export { AlertsResource } from './resources/alerts.js';
export { WatchlistResource } from './resources/watchlist.js';
