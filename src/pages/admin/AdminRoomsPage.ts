import type { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';
import { AdminRoomDetailPage } from './AdminRoomDetailPage';

/** `/admin/rooms`: the list of rooms and the "create room" row. */
export class AdminRoomsPage extends AdminBasePage {
  readonly createRoomButton: Locator;

  constructor(page: Page) {
    super(page);
    this.createRoomButton = page.getByRole('button', { name: 'Create' });
  }

  protected path(): string {
    return '/admin/rooms';
  }

  protected readyIndicator(): Locator {
    return this.createRoomButton;
  }

  /** A room in the list, by its unique room name (the list rows have no roles). */
  room(roomName: string): Locator {
    return this.page.getByText(roomName, { exact: true });
  }

  async openRoom(roomName: string): Promise<AdminRoomDetailPage> {
    await this.room(roomName).click();
    return new AdminRoomDetailPage(this.page, roomName).waitUntilLoaded();
  }
}
