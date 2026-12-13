import type { APIResponse } from '@playwright/test';
import { BaseApiClient } from './BaseApiClient';
import type { Guest } from '../helpers/testData';
import type { StayDates } from '../helpers/dates';

export interface Booking {
  bookingid: number;
  roomid: number;
  firstname: string;
  lastname: string;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
}

export interface BookingRequest extends Guest {
  roomid: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
}

export class BookingApi extends BaseApiClient {
  /** Same payload the guest booking form sends. */
  static payload(roomId: number, guest: Guest, stay: Pick<StayDates, 'checkin' | 'checkout'>): BookingRequest {
    return {
      roomid: roomId,
      ...guest,
      depositpaid: false,
      bookingdates: { checkin: stay.checkin, checkout: stay.checkout },
    };
  }

  /**
   * POST /api/booking (public). Returns the raw response: the status code is
   * what booking-validation tests assert on.
   */
  async create(body: BookingRequest): Promise<APIResponse> {
    return this.request.post('/api/booking', { data: body });
  }

  /** GET /api/booking?roomid={id} (admin). */
  async listForRoom(roomId: number): Promise<Booking[]> {
    const response = await this.withRetry(() => this.request.get('/api/booking', { params: { roomid: roomId } }));
    await this.expectStatus(response, 200);
    const json = (await response.json()) as { bookings: Booking[] };
    return json.bookings;
  }
}
