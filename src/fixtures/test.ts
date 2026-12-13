import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { env } from '../config/env';
import { AuthApi } from '../api/AuthApi';
import { BookingApi } from '../api/BookingApi';
import { RoomApi, type Room } from '../api/RoomApi';
import { buildRoom } from '../helpers/testData';
import type { StayDates } from '../helpers/dates';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { ReservationPage } from '../pages/guest/ReservationPage';

interface AdminApi {
  rooms: RoomApi;
  bookings: BookingApi;
}

interface Fixtures {
  /** API clients on a context that is already logged in as admin. */
  adminApi: AdminApi;
  /** A room created for this test only and deleted afterwards. */
  isolatedRoom: Room;
  adminLoginPage: AdminLoginPage;
  /** Factory: the reservation page needs a room and dates, known only inside the test. */
  reservationPageFor: (roomId: number, stay: StayDates) => ReservationPage;
}

/**
 * The suite's `test`. Specs import `test` and `expect` from here instead of
 * '@playwright/test', and receive ready-made page objects and API clients.
 */
export const test = base.extend<Fixtures>({
  adminApi: async ({ playwright }, use) => {
    const context: APIRequestContext = await playwright.request.newContext({ baseURL: env.baseURL });
    await new AuthApi(context).login(env.adminUser, env.adminPassword);
    await use({ rooms: new RoomApi(context), bookings: new BookingApi(context) });
    await context.dispose();
  },

  isolatedRoom: async ({ adminApi }, use) => {
    const room = await adminApi.rooms.create(buildRoom());
    await use(room);
    // Leave the shared demo as we found it. A failed clean-up is reported but does
    // not fail the test: the demo's own reset removes the room within ~10 minutes.
    try {
      await adminApi.rooms.delete(room.roomid);
    } catch (error) {
      base.info().annotations.push({ type: 'warning', description: `Room ${room.roomid} not deleted: ${error}` });
    }
  },

  adminLoginPage: async ({ page }, use) => {
    await use(new AdminLoginPage(page));
  },

  reservationPageFor: async ({ page }, use) => {
    await use((roomId, stay) => new ReservationPage(page, roomId, stay));
  },
});

export { expect };
