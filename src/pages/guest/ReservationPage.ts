import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import type { Guest } from '../../helpers/testData';
import type { StayDates } from '../../helpers/dates';

/**
 * Guest-facing room page: `/reservation/{roomId}?checkin=…&checkout=…`.
 *
 * The page reads the stay dates from the URL (the home page's "Book now" links
 * build exactly this URL), so tests set dates without driving the calendar.
 */
export class ReservationPage extends BasePage {
  // Booking panel
  readonly bookThisRoomHeading: Locator;
  readonly reserveNowButton: Locator;
  readonly cancelButton: Locator;

  // Guest details form (inputs expose accessible names, so role-based locators work)
  readonly firstnameInput: Locator;
  readonly lastnameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;

  // Validation feedback. The page also always contains an empty Next.js
  // route-announcer `alert`, so the error alert is the one holding list items.
  readonly errorAlert: Locator;
  readonly errorMessages: Locator;

  // Confirmation
  readonly bookingConfirmedHeading: Locator;
  readonly returnHomeLink: Locator;

  constructor(
    page: Page,
    private readonly roomId: number,
    private readonly stay: StayDates,
  ) {
    super(page);
    this.bookThisRoomHeading = page.getByRole('heading', { name: 'Book This Room' });
    this.reserveNowButton = page.getByRole('button', { name: 'Reserve Now' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });

    this.firstnameInput = page.getByRole('textbox', { name: 'Firstname' });
    this.lastnameInput = page.getByRole('textbox', { name: 'Lastname' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.phoneInput = page.getByRole('textbox', { name: 'Phone' });

    this.errorAlert = page.getByRole('alert').filter({ has: page.getByRole('listitem') });
    this.errorMessages = this.errorAlert.getByRole('listitem');

    this.bookingConfirmedHeading = page.getByRole('heading', { name: 'Booking Confirmed' });
    this.returnHomeLink = page.getByRole('link', { name: 'Return home' });
  }

  protected path(): string {
    const { checkin, checkout } = this.stay;
    return `/reservation/${this.roomId}?checkin=${checkin}&checkout=${checkout}`;
  }

  protected readyIndicator(): Locator {
    return this.reserveNowButton;
  }

  /** "£111 x 2 nights" line of the price summary. */
  nightsLine(pricePerNight: number, nights: number): Locator {
    return this.page.getByText(`£${pricePerNight} x ${nights} night${nights === 1 ? '' : 's'}`, { exact: true });
  }

  /** An exact amount anywhere in the booking panel, e.g. the total `£262`. */
  amount(text: string): Locator {
    return this.page.getByText(text, { exact: true });
  }

  /** The "2027-08-10 - 2027-08-12" line shown after a successful booking. */
  confirmedDates(): Locator {
    return this.page.getByText(`${this.stay.checkin} - ${this.stay.checkout}`, { exact: true });
  }

  /** Validation messages, sorted: the server returns them in no stable order. */
  async sortedErrorMessages(): Promise<string[]> {
    return (await this.errorMessages.allInnerTexts()).map((text) => text.trim()).sort();
  }

  /** First "Reserve Now" click reveals the guest details form. */
  async startBooking(): Promise<void> {
    await this.reserveNowButton.click();
    await this.firstnameInput.waitFor();
  }

  async fillGuestDetails(guest: Partial<Guest>): Promise<void> {
    if (guest.firstname !== undefined) await this.firstnameInput.fill(guest.firstname);
    if (guest.lastname !== undefined) await this.lastnameInput.fill(guest.lastname);
    if (guest.email !== undefined) await this.emailInput.fill(guest.email);
    if (guest.phone !== undefined) await this.phoneInput.fill(guest.phone);
  }

  /** Second "Reserve Now" click submits the form. */
  async submit(): Promise<void> {
    await this.reserveNowButton.click();
  }

  /** Whole happy path in one call, for tests where booking is a precondition. */
  async bookAs(guest: Guest): Promise<void> {
    await this.startBooking();
    await this.fillGuestDetails(guest);
    await this.submit();
  }
}
