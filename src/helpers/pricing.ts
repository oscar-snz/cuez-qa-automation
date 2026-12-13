/**
 * Price rules as the reservation page shows them (observed on the live site,
 * there is no written spec): nightly price × nights, plus two flat fees.
 */
export const CLEANING_FEE = 25;
export const SERVICE_FEE = 15;

export function stayTotal(pricePerNight: number, nights: number): number {
  return pricePerNight * nights + CLEANING_FEE + SERVICE_FEE;
}

/** Formats an amount the way the site does: `£262`. */
export function gbp(amount: number): string {
  return `£${amount}`;
}
