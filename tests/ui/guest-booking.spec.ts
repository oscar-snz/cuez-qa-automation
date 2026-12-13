import { test, expect } from '../../src/fixtures/test';
import { env } from '../../src/config/env';
import { buildGuest } from '../../src/helpers/testData';
import { futureStay } from '../../src/helpers/dates';
import { gbp, stayTotal } from '../../src/helpers/pricing';

/**
 * Scenario 1 — the core business flow, end to end.
 * A guest books a room; the hotel sees exactly that booking in the admin area.
 * If this breaks, the hotel loses or misreads bookings (S1 for a booking business).
 */
test.describe('Guest booking reaches the admin area', () => {
  test('a guest books a room and the admin sees the same guest and dates @e2e', async ({
    isolatedRoom,
    reservationPageFor,
    adminLoginPage,
    adminApi,
  }) => {
    const guest = buildGuest();
    const stay = futureStay(2);
    const reservation = reservationPageFor(isolatedRoom.roomid, stay);

    await test.step('Guest sees the right price for the stay before booking', async () => {
      await reservation.open();
      await expect(reservation.nightsLine(isolatedRoom.roomPrice, stay.nights)).toBeVisible();
      await expect(reservation.amount(gbp(stayTotal(isolatedRoom.roomPrice, stay.nights)))).toBeVisible();
    });

    await test.step('Guest submits valid details and gets a confirmation with the booked dates', async () => {
      await reservation.bookAs(guest);
      await expect(reservation.bookingConfirmedHeading).toBeVisible();
      await expect(reservation.confirmedDates()).toBeVisible();
      await reservation.attachScreenshot('guest-confirmation');
    });

    await test.step('Admin finds the booking under the room, with the same guest and dates', async () => {
      await adminLoginPage.open();
      const rooms = await adminLoginPage.loginAs(env.adminUser, env.adminPassword);
      const roomDetail = await rooms.openRoom(isolatedRoom.roomName);

      await expect(roomDetail.bookingRow(guest.lastname)).toHaveCount(1);
      for (const value of [guest.firstname, guest.lastname, stay.checkin, stay.checkout]) {
        await expect(roomDetail.bookingValue(guest.lastname, value)).toBeVisible();
      }
      await roomDetail.attachScreenshot('admin-room-bookings');
    });

    await test.step('Exactly one booking was stored (no duplicate from the two-step form)', async () => {
      const bookings = await adminApi.bookings.listForRoom(isolatedRoom.roomid);
      expect(bookings).toHaveLength(1);
      expect(bookings[0]).toMatchObject({
        firstname: guest.firstname,
        lastname: guest.lastname,
        bookingdates: { checkin: stay.checkin, checkout: stay.checkout },
      });
    });
  });
});
