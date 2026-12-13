/**
 * Builders for unique, fictitious test data.
 *
 * The demo site is shared with other people and resets about every 10 minutes,
 * so every test creates its own data and tags it with a unique suffix. That
 * keeps tests independent of each other, of run order and of other users.
 */

export interface Guest {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

export interface RoomInput {
  roomName: string;
  type: 'Single' | 'Twin' | 'Double' | 'Family' | 'Suite';
  accessible: boolean;
  roomPrice: number;
  features: string[];
  image: string;
  description: string;
}

/** Short, unique, letters+digits only: e.g. `k3x9q2`. Safe inside names. */
export function uniqueSuffix(): string {
  return (Date.now().toString(36) + Math.random().toString(36).slice(2, 4)).slice(-6);
}

/**
 * A valid guest that satisfies the site's validation rules:
 * firstname 3–18 chars, lastname 3–30 chars, well-formed email, phone 11–21 chars.
 * Names are fictitious; the e-mail uses the reserved `.test` domain.
 */
export function buildGuest(overrides: Partial<Guest> = {}): Guest {
  const id = uniqueSuffix();
  return {
    firstname: 'Quinn',
    lastname: `Guest-${id}`,
    email: `qa.guest.${id}@example.test`,
    phone: `0770090${Math.floor(1000 + Math.random() * 9000)}`,
    ...overrides,
  };
}

/** A room owned by the test run, so bookings never collide with other users' data. */
export function buildRoom(overrides: Partial<RoomInput> = {}): RoomInput {
  const id = uniqueSuffix();
  return {
    roomName: `QA-${id}`,
    type: 'Single',
    accessible: true,
    roomPrice: 111,
    features: ['WiFi', 'TV'],
    image: '/images/room2.jpg',
    description: `Created by the automated suite (${id}); deleted after the test.`,
    ...overrides,
  };
}
