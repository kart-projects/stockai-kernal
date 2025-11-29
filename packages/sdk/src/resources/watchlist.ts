import type { WatchlistItem } from '../types.js';
import type { FetchFn } from '../client.js';

export class WatchlistResource {
  constructor(private fetchFn: FetchFn) {}

  /**
   * Get the user's watchlist
   */
  async list(): Promise<WatchlistItem[]> {
    const json = await this.fetchFn<WatchlistItem[]>('/watchlist');

    if (!json.success) {
      throw new Error(json.error || 'Failed to fetch watchlist');
    }

    return json.data;
  }

  /**
   * Add a symbol to the watchlist
   */
  async add(symbol: string): Promise<WatchlistItem> {
    const json = await this.fetchFn<WatchlistItem>('/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol }),
    });

    if (!json.success) {
      throw new Error(json.error || 'Failed to add to watchlist');
    }

    return json.data;
  }

  /**
   * Remove a symbol from the watchlist
   */
  async remove(symbol: string): Promise<void> {
    const json = await this.fetchFn<null>(`/watchlist/${encodeURIComponent(symbol)}`, {
      method: 'DELETE',
    });

    if (!json.success) {
      throw new Error(json.error || 'Failed to remove from watchlist');
    }
  }
}
