import type { CryptoPrice } from '../types.js';
import type { FetchFn } from '../client.js';

export class CryptoResource {
  constructor(private fetchFn: FetchFn) {}

  /**
   * Get cryptocurrency price
   */
  async get(symbol: string): Promise<CryptoPrice> {
    const json = await this.fetchFn<CryptoPrice>(`/crypto/${encodeURIComponent(symbol)}`);

    if (!json.success) {
      throw new Error(json.error || 'Failed to fetch crypto data');
    }

    return json.data;
  }
}
