import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Parent of every page object.
 *
 * Holds what all pages share: the Playwright `page`, navigation to the page's
 * own path, and a "loaded" check that each child defines for itself.
 *
 * Locator policy for every subclass (Playwright's recommended order,
 * https://playwright.dev/docs/locators#quick-guide):
 *   1. getByRole        – what users and assistive tech see
 *   2. getByLabel       – form fields with a label
 *   3. getByPlaceholder – fields without a label
 *   4. getByText        – non-interactive content
 *   5. getByAltText / getByTitle
 *   6. getByTestId      – (the app exposes no data-testid attributes)
 *   7. CSS / XPath      – last resort, scoped and documented where used
 */
export abstract class BasePage {
  protected constructor(protected readonly page: Page) {}

  /** Path of this page relative to baseURL, e.g. `/admin/rooms`. */
  protected abstract path(): string;

  /** An element that only appears once this page is usable. */
  protected abstract readyIndicator(): Locator;

  /** Navigate straight to this page and wait until it is usable. */
  async open(): Promise<this> {
    await this.page.goto(this.path());
    await this.waitUntilLoaded();
    return this;
  }

  /** Wait for the page's ready indicator; the app renders client-side after load. */
  async waitUntilLoaded(): Promise<this> {
    await expect(this.readyIndicator()).toBeVisible();
    return this;
  }

  /** Full-page screenshot attached to the HTML report as evidence. */
  async attachScreenshot(name: string): Promise<void> {
    await test.info().attach(name, {
      body: await this.page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  }
}
