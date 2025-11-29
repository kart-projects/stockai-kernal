import type { StockAIClientConfig, ApiResponse } from './types.js';
import { StocksResource } from './resources/stocks.js';
import { AnalysisResource } from './resources/analysis.js';
import { CryptoResource } from './resources/crypto.js';
import { AlertsResource } from './resources/alerts.js';
import { WatchlistResource } from './resources/watchlist.js';

const DEFAULT_TIMEOUT = 30000; // 30 seconds

export type FetchFn = <T>(path: string, options?: RequestInit) => Promise<ApiResponse<T>>;

export class StockAIClient {
  private baseUrl: string;
  private apiKey?: string;
  private timeout: number;

  // Resource instances
  public readonly stocks: StocksResource;
  public readonly analysis: AnalysisResource;
  public readonly crypto: CryptoResource;
  public readonly alerts: AlertsResource;
  public readonly watchlist: WatchlistResource;

  constructor(config: StockAIClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.apiKey = config.apiKey;
    this.timeout = config.timeout ?? DEFAULT_TIMEOUT;

    // Initialize resources with bound fetch function
    const fetchFn = this.fetchJson.bind(this) as FetchFn;
    this.stocks = new StocksResource(fetchFn);
    this.analysis = new AnalysisResource(fetchFn);
    this.crypto = new CryptoResource(fetchFn);
    this.alerts = new AlertsResource(fetchFn);
    this.watchlist = new WatchlistResource(fetchFn);
  }

  /**
   * Internal fetch wrapper with auth headers, timeout, and typed JSON response
   */
  private async fetchJson<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}/api/v1${path}`;

    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      const json = await response.json();
      return json as ApiResponse<T>;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Health check
   */
  async health(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${this.baseUrl}/health`);
    const json = await response.json();
    return json as { status: string; timestamp: string };
  }
}
