import { test, expect } from '../../src/fixtures/test';
import { buildGuest, type Guest } from '../../src/helpers/testData';
import { futureStay } from '../../src/helpers/dates';

/**
 * Scenario 2 — booking-form validation (negative and boundary cases).
 * Bad input must be refused with a message the guest can act on, and must not
 * create a booking. The server returns the messages in no stable order, so the
 * tests compare them as a sorted list, never by position.
 */
test.describe('Booking form validation', () => {
  test('an empty form is rejected with one message per rule and no booking is created', async ({
    isolatedRoom,
    reservationPageFor,
    adminApi,
  }) => {
    const reservation = reservationPageFor(isolatedRoom.roomid, futureStay(2));
    await reservation.open();
    await reservation.startBooking();
    await reservation.submit();

    const expected = [
      'Firstname should not be blank',
      'Lastname should not be blank',
      'size must be between 3 and 18', // firstname length
      'size must be between 3 and 30', // lastname length
      'size must be between 11 and 21', // phone length
      'must not be empty', // email
      'must not be empty', // phone
    ].sort();
    // expect.poll retries until the alert has rendered, then compares order-independently.
    await expect.poll(() => reservation.sortedErrorMessages()).toEqual(expected);
    await expect(reservation.bookingConfirmedHeading).toBeHidden();
    expect(await adminApi.bookings.listForRoom(isolatedRoom.roomid)).toHaveLength(0);
  });

  // Boundary values, one field broken at a time and everything else valid,
  // so each case proves exactly one rule.
  const invalidFields: { title: string; override: Partial<Guest>; message: string }[] = [
    { title: 'an e-mail without @ and domain', override: { email: 'not-an-email' }, message: 'must be a well-formed email address' },
    { title: 'a phone one digit too short (10)', override: { phone: '0770090012' }, message: 'size must be between 11 and 21' },
    { title: 'a first name one character too short (2)', override: { firstname: 'Al' }, message: 'size must be between 3 and 18' },
    { title: 'a last name one character too long (31)', override: { lastname: 'L'.repeat(31) }, message: 'size must be between 3 and 30' },
  ];

  for (const { title, override, message } of invalidFields) {
    test(`rejects ${title}`, async ({ isolatedRoom, reservationPageFor, adminApi }) => {
      const reservation = reservationPageFor(isolatedRoom.roomid, futureStay(1));
      await reservation.open();
      await reservation.startBooking();
      await reservation.fillGuestDetails(buildGuest(override));
      await reservation.submit();

      await expect(reservation.errorMessages).toHaveText([message]);
      await expect(reservation.bookingConfirmedHeading).toBeHidden();
      expect(await adminApi.bookings.listForRoom(isolatedRoom.roomid)).toHaveLength(0);
    });
  }
});
