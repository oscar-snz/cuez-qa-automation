# Restful Booker Platform: booking tests (Cuez QA take-home, Part 3, target B)

Playwright + TypeScript tests for the public practice app https://automationintesting.online.

## Run it

Prerequisites: Node 18 or newer (tested on Node 24, Windows 11), and internet access.

```bash
npm ci
npm test            # installs Chromium if needed, then runs all tests
npm run report      # opens the HTML report
```

Also: `npm run test:ui`, `npm run test:api`, `npm run test:headed`, `npm run typecheck`.

**Evidence of a run:** [`report/`](report/) is committed. It holds the HTML report of the last full run (`npm run report` to open it), with a video and a screenshot of every UI test, plus `report/junit.xml`. Each run overwrites it. Every push also runs the suite on GitHub Actions and attaches the same report as the `playwright-report` artifact.

## What I automated and why

| Spec | Scenario | Why |
| --- | --- | --- |
| `tests/ui/guest-booking.spec.ts` | A guest books a room; the admin sees the same guest and dates under that room, and exactly one booking is stored. | The core business flow. If a booking is lost or wrong, the hotel and the guest are harmed directly (S1). It crosses guest UI, API and admin UI. |
| `tests/ui/booking-form-validation.spec.ts` | Empty form shows every rule's message; boundary values (2-char first name, 31-char last name, 10-digit phone, bad e-mail) are each refused, and no booking is created. | The most-used negative path. One field broken at a time, so each case proves exactly one rule. |
| `tests/api/booking-api.spec.ts` (bonus) | Valid booking → 201; overlapping stay → 409; two **known defects** (below). | Date rules are faster and more precise to check at the API than through the calendar. |

**Not automated, on purpose:** the calendar widget (slow and brittle; the reservation URL carries the dates the same way the home page's "Book now" links do), the contact form, branding, and the Report calendar, which are lower risk than bookings. I also skipped cross-browser runs, to stay gentle on a shared public service.

## Known defects (tests marked `test.fail()`)

These tests state the expected behaviour and are expected to fail until the bug is fixed. Playwright reports them as passing while the defect is present, and flags them as soon as the behaviour changes.

1. **Check-out before check-in returns 409 Conflict with an empty body** instead of a 400 with a message. The room has no other bookings, so "conflict" misleads API clients. The same happens for a zero-night stay.
2. **A stay entirely in the past (2020) is accepted with 201** and stored.

## Design

- **Page Object Model with inheritance.** `BasePage` (abstract: `open()`, `waitUntilLoaded()`, screenshot evidence) → `ReservationPage`, `AdminLoginPage`, and `AdminBasePage` (shared admin nav, logout) → `AdminRoomsPage`, `AdminRoomDetailPage`. Each page defines only its `path()` and `readyIndicator()`; specs never touch raw selectors.
- **API clients**: `BaseApiClient` (status checks with readable errors, retry on network errors) → `AuthApi`, `RoomApi`, `BookingApi`.
- **Fixtures** (`src/fixtures/test.ts`) inject page objects, a logged-in admin API, and an `isolatedRoom`.
- **Helpers**: unique test data (`testData.ts`), UTC date maths (`dates.ts`), price rules (`pricing.ts`).
- **Locators** follow Playwright's recommended order: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByAltText`/`getByTitle` → `getByTestId` → CSS. The app has no `data-testid`s. CSS is used once, for the admin booking rows (plain `div`/`p`, no roles), scoped to `.detail` and filtered by the guest's unique last name.

## Test data, and how the tests handle an unreliable public site

- **Each test creates its own room via the API and deletes it afterwards**, then books it with a unique fictitious guest (`Guest-<id>`, `@example.test`). Tests never depend on existing data or on each other, can run in any order and in parallel, and cannot collide with other users' bookings.
- A **pre-flight check** (`src/global-setup.ts`) stops the run with a clear message if the site is down.
- Setup, read and clean-up API calls **retry on connection resets, timeouts and 5xx**. The request under test is never retried, so a retry cannot hide a defect or create a duplicate booking.
- Each test is retried once locally (twice on CI) to absorb the ~10-minute data reset. Traces, screenshots and video are kept for failures.
- Validation messages come back in a random order, so they are compared as a sorted list.

## CI

`.github/workflows/playwright.yml` runs a type check and the tests on every push to `main` and every pull request, and uploads the HTML report as an artifact (kept 14 days).

## With more time

- Admin side: edit and delete a booking, and check the calendar on the Report page.
- Contact form → Messages in admin, with the same isolation pattern.
- Run the date-rule matrix through the UI as well as the API, plus accessibility checks with `@axe-core/playwright`.
- Firefox and WebKit projects, and a local Docker copy of the app for fully isolated, faster runs.
