import type { APIRequestContext, APIResponse } from '@playwright/test';

const TRANSIENT_ERRORS = /ECONNRESET|ETIMEDOUT|ECONNREFUSED|EAI_AGAIN|socket hang up|Timeout \d+ms exceeded/i;

/**
 * Parent of every API client. Wraps a Playwright APIRequestContext (which keeps
 * the auth cookie between calls) and gives children two shared behaviours:
 * readable errors for unexpected statuses, and retries for flaky networks.
 */
export abstract class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  /** Throw with URL, status and body when a setup/teardown call fails. */
  protected async expectStatus(response: APIResponse, expected: number | number[]): Promise<APIResponse> {
    const allowed = Array.isArray(expected) ? expected : [expected];
    if (!allowed.includes(response.status())) {
      const body = await response.text().catch(() => '<no body>');
      throw new Error(
        `${response.url()} returned ${response.status()}, expected ${allowed.join(' or ')}. Body: ${body.slice(0, 500)}`,
      );
    }
    return response;
  }

  /**
   * Retry a call that failed at network level (connection reset, timeout) or
   * with a 5xx from the edge. Only for setup, teardown and read calls: the
   * request under test is never retried, so a retry cannot hide a defect or
   * create a duplicate booking.
   */
  protected async withRetry(call: () => Promise<APIResponse>, attempts = 3): Promise<APIResponse> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        const response = await call();
        if (response.status() < 500 || attempt === attempts) return response;
        lastError = new Error(`${response.url()} returned ${response.status()}`);
      } catch (error) {
        if (!TRANSIENT_ERRORS.test(String(error)) || attempt === attempts) throw error;
        lastError = error;
      }
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
    throw lastError;
  }
}
