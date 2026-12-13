export interface StayDates {
  /** ISO date, yyyy-mm-dd, as the site's URLs and API use it. */
  checkin: string;
  checkout: string;
  nights: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** yyyy-mm-dd in UTC, so results do not depend on the machine's time zone. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * A stay that starts `daysAhead` days from today and lasts `nights` nights.
 * Each test books its own room, so fixed offsets cannot collide with other users.
 */
export function futureStay(nights = 2, daysAhead = 30): StayDates {
  const today = new Date();
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) + daysAhead * DAY_MS;
  return {
    checkin: toIsoDate(new Date(start)),
    checkout: toIsoDate(new Date(start + nights * DAY_MS)),
    nights,
  };
}
