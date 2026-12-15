# Clyde Spoke — Glasgow Mobile Bike Repair (Demo)

A runnable Next.js (App Router) + TypeScript + Tailwind CSS demo web application for a mobile bicycle repair mechanic serving Glasgow. No external databases or third-party services are required.

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

- **Landing page:** `/` — hero with instant postcode check, services & pricing, Glasgow coverage map & districts, and Book Now CTAs.
- **6-step booking flow:** `/book` — UK postcode validation & Glasgow allowlist check, multi-service selection, 14-day / 2-hour slot picker, customer details, simulated £15 booking-fee checkout, and confirmation receipt.
- **Admin dashboard:** `/admin` — view all bookings, search/filter by status, and update job statuses (`confirmed`, `en_route`, `completed`, `cancelled`).

## Editing Covered Postcode Areas

All Glasgow service areas and the booking fee live in a single configuration file:

**`config/serviceAreas.ts`**

1. Open `config/serviceAreas.ts`.
2. Add or remove outward postcode codes in `ALLOWED_OUTWARD_CODES`:

```ts
export const ALLOWED_OUTWARD_CODES: readonly string[] = [
  "G1", "G2", "G3", "G4", "G5",
  "G11", "G12", "G13", "G14",
  "G20", "G21", "G22", "G23",
  "G31", "G32", "G33", "G34",
  "G41", "G42", "G43", "G44",
  "G51", "G52", "G53",
  // Example: add "G45" or "G61" here
];
```

3. Optionally update `SERVICE_AREA_GROUPS` in the same file so the new outward code appears under a named region on the landing page, coverage map, and out-of-area message.
4. To adjust the call-out/booking fee, change `BOOKING_FEE_GBP` at the top of `config/serviceAreas.ts`.

## Editing Services & Prices

Repair types, prices, and estimated durations are configured in **`config/services.ts`**.

## Data Storage & Seed Data

Bookings are stored locally in a JSON file at `data/bookings.json` via `lib/bookings.ts`:
- On first run (if `data/bookings.json` is missing), the app automatically seeds 3 example Glasgow bookings (`G12 8QQ`, `G41 3AB`, `G3 8EX`).
- New bookings created through `/book` are persisted to `data/bookings.json` and immediately mark their time slot as booked in `/api/slots` and appear in `/admin`.
- Delete `data/bookings.json` at any time to reset back to the seeded example bookings.

## Project Structure

```text
app/
  page.tsx                 # Landing page
  book/page.tsx            # 6-step mobile booking flow
  admin/page.tsx           # Mechanic admin bookings dashboard
  api/
    bookings/route.ts      # GET / POST bookings
    bookings/[id]/route.ts # GET / PATCH booking status
    slots/route.ts         # GET next 14 days of 2-hour windows
components/
  Navbar.tsx
  Footer.tsx
  HeroPostcodeForm.tsx
  GlasgowMapIllustration.tsx
  BookingFlow.tsx
  AdminDashboard.tsx
config/
  serviceAreas.ts          # Editable Glasgow postcode allowlist & UK validator
  services.ts              # Repair services catalog & prices
lib/
  bookings.ts              # Local JSON file store + seed data
  slots.ts                 # 14-day mock slot generator
  types.ts                 # Shared TypeScript interfaces
```
