import { test, expect } from '../../src/fixtures/test';
import { BookingApi } from '../../src/api/BookingApi';
import { buildGuest } from '../../src/helpers/testData';
import { futureStay, type StayDates } from '../../src/helpers/dates';

/**
 * Bonus — booking rules at API level (POST /api/booking).
 * Faster and more precise than the UI for date rules, which the UI cannot
 * easily reach (the calendar only lets guests pick valid ranges).
 */
test.describe('Booking API: date rules', () => {
  // Public endpoint: a fresh, unauthenticated context, as a guest's browser would be.
  let guestApi: BookingApi;
  test.beforeEach(async ({ request }) => {
    guestApi = new BookingApi(request);
  });

  test('a valid booking is created (201) and stored once for the room', async ({ isolatedRoom, adminApi }) => {
    const guest = buildGuest();
    const stay = futureStay(3);

    const response = await guestApi.create(BookingApi.payload(isolatedRoom.roomid, guest, stay));

    expect(response.status()).toBe(201);
    const stored = await adminApi.bookings.listForRoom(isolatedRoom.roomid);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({
      roomid: isolatedRoom.roomid,
      lastname: guest.lastname,
      bookingdates: { checkin: stay.checkin, checkout: stay.checkout },
    });
  });

  test('a stay that overlaps an existing booking is refused with 409 (no double booking)', async ({
    isolatedRoom,
    adminApi,
  }) => {
    const first = futureStay(3, 40); // nights 40, 41, 42 from today
    const overlapping = futureStay(2, 41); // starts inside the first stay
    expect((await guestApi.create(BookingApi.payload(isolatedRoom.roomid, buildGuest(), first))).status()).toBe(201);

    const response = await guestApi.create(BookingApi.payload(isolatedRoom.roomid, buildGuest(), overlapping));

    expect(response.status()).toBe(409);
    expect(await adminApi.bookings.listForRoom(isolatedRoom.roomid)).toHaveLength(1);
  });

  test.describe('Known defects (expected to fail until fixed)', () => {
    test('check-out before check-in is refused as a validation error (400)', async ({ isolatedRoom }) => {
      test.fail(true, 'Known defect: returns 409 Conflict with an empty body instead of 400 with a message. Room has no other bookings, so 409 is misleading.');
      const stay = futureStay(3, 60);
      const reversed: StayDates = { checkin: stay.checkout, checkout: stay.checkin, nights: -3 };

      const response = await guestApi.create(BookingApi.payload(isolatedRoom.roomid, buildGuest(), reversed));

      expect(response.status()).toBe(400);
    });

    test('a stay entirely in the past is refused', async ({ isolatedRoom, adminApi }) => {
      test.fail(true, 'Known defect: a booking for 2020 dates is accepted with 201 and stored.');
      const past: StayDates = { checkin: '2020-01-01', checkout: '2020-01-03', nights: 2 };

      const response = await guestApi.create(BookingApi.payload(isolatedRoom.roomid, buildGuest(), past));

      expect(response.status(), 'past dates should be a 4xx validation error').toBeGreaterThanOrEqual(400);
      expect(await adminApi.bookings.listForRoom(isolatedRoom.roomid)).toHaveLength(0);
    });
  });
});
