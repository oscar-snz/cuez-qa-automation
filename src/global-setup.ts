import { request } from '@playwright/test';
import { env } from './config/env';

/**
 * Fail fast with a clear message when the public demo is down, instead of
 * every test timing out one by one with a confusing locator error.
 */
export default async function globalSetup(): Promise<void> {
  const context = await request.newContext({ baseURL: env.baseURL, timeout: 30_000 });
  try {
    const response = await context.get('/api/room');
    if (!response.ok()) {
      throw new Error(`status ${response.status()}`);
    }
  } catch (error) {
    throw new Error(
      `Pre-flight check failed: ${env.baseURL}/api/room is not reachable (${(error as Error).message}). ` +
        'The public demo site may be down or resetting; wait a minute and run again.',
    );
  } finally {
    await context.dispose();
  }
}
