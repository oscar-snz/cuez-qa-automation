import { BaseApiClient } from './BaseApiClient';

export class AuthApi extends BaseApiClient {
  /**
   * POST /api/auth/login. On success the server sets a `token` cookie, which the
   * shared APIRequestContext stores and sends on every later call.
   */
  async login(username: string, password: string): Promise<void> {
    const response = await this.withRetry(() => this.request.post('/api/auth/login', { data: { username, password } }));
    await this.expectStatus(response, 200);
  }
}
