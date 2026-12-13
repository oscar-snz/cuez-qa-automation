import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * Parent of every page behind the admin login. Adds the navigation bar
 * that all admin pages share on top of what BasePage provides.
 */
export abstract class AdminBasePage extends BasePage {
  readonly roomsNavLink: Locator;
  readonly reportNavLink: Locator;
  readonly messagesNavLink: Locator;
  readonly logoutButton: Locator;

  protected constructor(page: Page) {
    super(page);
    this.roomsNavLink = page.getByRole('link', { name: 'Rooms', exact: true });
    this.reportNavLink = page.getByRole('link', { name: 'Report', exact: true });
    // The link's name includes the unread counter ("Messages 14"), so match the start only.
    this.messagesNavLink = page.getByRole('link', { name: /^Messages/ });
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }
}
