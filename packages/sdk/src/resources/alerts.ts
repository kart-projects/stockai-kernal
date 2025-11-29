import type { Alert, UserPreferences, CreateAlertRequest } from '../types.js';
import type { FetchFn } from '../client.js';

export class AlertsResource {
  constructor(private fetchFn: FetchFn) {}

  /**
   * List all alerts for the authenticated user
   */
  async list(): Promise<Alert[]> {
    const json = await this.fetchFn<Alert[]>('/alerts');

    if (!json.success) {
      throw new Error(json.error || 'Failed to fetch alerts');
    }

    return json.data;
  }

  /**
   * Create a new alert
   */
  async create(request: CreateAlertRequest): Promise<Alert> {
    const json = await this.fetchFn<Alert>('/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (!json.success) {
      throw new Error(json.error || 'Failed to create alert');
    }

    return json.data;
  }

  /**
   * Update user alert preferences
   */
  async updatePreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    const json = await this.fetchFn<UserPreferences>('/alerts/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(preferences),
    });

    if (!json.success) {
      throw new Error(json.error || 'Failed to update preferences');
    }

    return json.data;
  }
}
