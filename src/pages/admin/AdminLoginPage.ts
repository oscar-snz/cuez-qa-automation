import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { AdminRoomsPage } from './AdminRoomsPage';

/** `/admin` when logged out. */
export class AdminLoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    // Both fields have a <label>, so getByLabel is the natural choice for a form.
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  protected path(): string {
    return '/admin';
  }

  protected readyIndicator(): Locator {
    return this.loginButton;
  }

  /** Logs in and returns the page the app lands on: the rooms list. */
  async loginAs(username: string, password: string): Promise<AdminRoomsPage> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    return new AdminRoomsPage(this.page).waitUntilLoaded();
  }
}
