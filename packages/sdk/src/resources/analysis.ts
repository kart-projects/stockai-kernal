import type { AnalysisResult } from '../types.js';
import type { FetchFn } from '../client.js';

export class AnalysisResource {
  constructor(private fetchFn: FetchFn) {}

  /**
   * Run AI analysis on a stock
   */
  async run(symbol: string): Promise<AnalysisResult> {
    const json = await this.fetchFn<AnalysisResult>(`/analysis/${encodeURIComponent(symbol)}`, {
      method: 'POST',
    });

    if (!json.success) {
      throw new Error(json.error || 'Failed to run analysis');
    }

    return json.data;
  }

  /**
   * Get cached analysis for a stock (if available)
   */
  async get(symbol: string): Promise<AnalysisResult | null> {
    const json = await this.fetchFn<AnalysisResult | null>(`/analysis/${encodeURIComponent(symbol)}`);

    if (!json.success) {
      throw new Error(json.error || 'Failed to get analysis');
    }

    return json.data;
  }
}
