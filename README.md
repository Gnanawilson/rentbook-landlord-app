# RentBook — Offline Rent Book for Small Landlords in India

> **Status: In development — Play Store launch planned, not yet published.**
> "RentBook" is a working name; final brand name is still to be confirmed.

RentBook helps small landlords in India track monthly rent without a paper
notebook or complicated software. Add tenants, mark rent paid / partial /
overdue, add electricity and maintenance charges, send a polite WhatsApp
reminder in one tap, and share an HRA-ready rent receipt.

The app is **offline-first**: all data stays on the landlord's phone.
No account, no server, no internet needed for daily use.

## Screenshots

Design prototype screens (approved design, green theme). The working app
follows the same screens and colours.

| Dashboard | Tenants | Collect rent |
| --- | --- | --- |
| ![Dashboard](docs/screenshots/01-dashboard.png) | ![Tenants](docs/screenshots/02-tenants.png) | ![Collect rent](docs/screenshots/03-collect-rent.png) |

| Rent receipt | WhatsApp reminder | Premium |
| --- | --- | --- |
| ![Rent receipt](docs/screenshots/04-receipt.png) | ![WhatsApp reminder](docs/screenshots/05-reminder.png) | ![Premium](docs/screenshots/06-premium.png) |

## Problem

Many small landlords (1–10 rooms/flats) still track rent in paper notebooks
or memory. Common problems:

- Forgetting who paid, who paid partially, and who is overdue
- Electricity / maintenance charges calculated separately every month
- Tenants asking for rent receipts for HRA (House Rent Allowance) proof
- Awkward follow-ups when rent is late

Existing rent-management apps are often built for large property managers,
need accounts and internet, or are too complex for a small landlord.

## Features (current MVP slice)

- **Dashboard** — collected vs pending this month, progress bar, and a
  "needs attention" list of overdue / partial tenants
- **Tenants** — list with PAID / PARTIAL / OVERDUE / DUE status chips and search
- **Add tenant** — name, room, monthly rent, due day, phone number
- **Collect rent** — rent + electricity + maintenance + water charges,
  total calculation, payment mode (UPI / Cash / Bank), optional UPI
  reference, full or partial payment
- **Rent receipt** — HRA-ready receipt (tenant, property, month, amounts,
  payment mode, landlord, optional landlord PAN) shared through the native
  share sheet or WhatsApp
- **WhatsApp reminder** — one tap opens WhatsApp (`wa.me` deep link) with a
  polite pre-filled message; no WhatsApp API cost
- **Premium screen** — Free (1 property, up to 3 tenants) vs Premium
  ₹99/month or ₹799/year. Display only in this slice; payment integration
  (Google Play Billing) comes at launch
- **Demo data** — sample property "Sri Lakshmi Apartments" with 4 tenants so
  every screen can be tried immediately; clear or reset it in Settings
- **Offline storage** — data persists on-device with AsyncStorage

## Tech stack

- [Expo](https://expo.dev) SDK 58 + React Native 0.88 + React 19
- TypeScript (strict mode)
- Expo Router (file-based navigation, screens in `src/app/`)
- AsyncStorage for offline persistence
  (planned migration to SQLite via `expo-sqlite` as data grows)

## Project structure

```
src/
  app/            Screens (Expo Router): dashboard, tenants, add,
                  collect/[id], receipt/[id], premium, settings
  types.ts        Data types + status/total calculation helpers
  data.ts         Demo seed data, AsyncStorage load/save, WhatsApp link
  store.tsx       Simple app-wide store (React context)
  ui.tsx          Shared UI components (cards, chips, buttons, fields)
  theme.ts        Approved green (#0F766E) colour theme
docs/screenshots/ Design prototype screenshots
```

## How to run

Requirements: Node.js 22+ and npm. Install the free **Expo Go** app on an
Android/iOS phone to preview on a real device.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx expo start

# 3. Scan the QR code with Expo Go (Android) or the Camera app (iOS)
#    Or press "w" in the terminal to open the web preview.
```

Useful commands:

```bash
npm run typecheck    # TypeScript check (tsc --noEmit)
npm run export:web   # Build a static web export to prove it compiles
npx expo-doctor      # Check dependency/config health
```

## How the rent status is calculated

For each tenant and month, the app stores one payment record
(rent due + charges + amount paid). Status is derived, never typed manually:

- **PAID** — amount paid ≥ rent + charges
- **PARTIAL** — some amount paid, balance remaining
- **OVERDUE** — nothing paid and the due day has passed
- **DUE** — nothing paid, due day not reached yet

## Roadmap

- [x] Design prototype (6 screens) and MVP slice with offline storage
- [ ] PDF rent receipt generation
- [ ] SQLite storage migration, backup / export
- [ ] PIN lock
- [ ] Monthly income reports
- [ ] Google Play closed testing (12 testers, 14 days — Google requirement
      for new personal developer accounts)
- [ ] Play Store production launch with Google Play Billing for Premium
- [ ] iOS / App Store version after Android revenue is proven

## Privacy notes

- Tenant data, phone numbers and the optional landlord PAN are stored only
  on the device in this version; nothing is uploaded anywhere.
- RentBook does not collect or hold rent money. Payments happen directly
  between tenant and landlord (UPI / cash / bank); the app only records them.

## Author

Built by **Gnana Wilson T** (GitHub: [Gnanawilson](https://github.com/Gnanawilson)),
M.Tech CSE student, as a product + academics project: a real app for small
landlords, built step by step towards a Play Store launch.
