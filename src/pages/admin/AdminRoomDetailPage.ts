import type { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** `/admin/room/{id}`: room details and the list of its bookings. */
export class AdminRoomDetailPage extends AdminBasePage {
  readonly roomHeading: Locator;

  constructor(
    page: Page,
    private readonly roomName: string,
    private readonly roomId?: number,
  ) {
    super(page);
    this.roomHeading = page.getByRole('heading', { name: `Room: ${roomName}` });
  }

  protected path(): string {
    if (this.roomId === undefined) {
      throw new Error('AdminRoomDetailPage.open() needs a roomId; otherwise reach it via AdminRoomsPage.openRoom()');
    }
    return `/admin/room/${this.roomId}`;
  }

  protected readyIndicator(): Locator {
    return this.roomHeading;
  }

  /**
   * One booking row, found by the guest's unique last name.
   *
   * Locator choice: the rows are plain <div>/<p> elements with no role, label or
   * data-testid, so the hierarchy falls through to CSS. The selector is kept as
   * narrow as possible: the per-booking container (`.detail`), filtered by a
   * user-visible value with getByText.
   */
  bookingRow(lastname: string): Locator {
    return this.page.locator('.detail').filter({ has: this.page.getByText(lastname, { exact: true }) });
  }

  /** A single value (name, price, date) inside a booking row. */
  bookingValue(lastname: string, value: string): Locator {
    return this.bookingRow(lastname).getByText(value, { exact: true });
  }
}
