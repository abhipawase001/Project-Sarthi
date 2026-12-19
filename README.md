# Project Sarthi

**Live App:** [https://project-sarthi.vercel.app/](https://project-sarthi.vercel.app/)

**Real-time public transport for small-city India** — hybrid GPS + Edge AI bus tracking, inclusive SMS/IVR access for feature phones, driver cockpit, eco-rewards, and a unified Depot & Authority operations portal.

Built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, **Leaflet**, **Supabase**, **Drizzle**, and **Twilio-compatible SMS/IVR webhooks**.

---

## Quick Start

### 1. Install dependencies
```bash
bun install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your Supabase credentials (and optional AI / Twilio keys):
```bash
cp .env.example .env
```

> **Note:** Cloud AI keys (`LOVABLE_API_KEY` or `GEMINI_API_KEY`) and Twilio credentials are optional in local development — Sarthi AI chat, anomaly explanations, depot scheduler/command bar, and web SMS/IVR simulators include deterministic local fallbacks.

### 3. Start the development server
```bash
bun run dev
```
The app starts at `http://localhost:8080/`.

---

## App Surfaces & Routes

| Route | Persona | Purpose |
| :--- | :--- | :--- |
| `/` | Everyone | Role gateway, pilot KPIs, architecture overview |
| `/live` | Passenger | Live Leaflet bus map, route & stop filters, Demo Fleet preview, Sarthi AI chat, SOS |
| `/channels` | Passenger (2G / Feature Phone) | Interactive SMS (`56161`) & multilingual Toll-Free IVR simulators + Twilio webhook URLs |
| `/rewards` | Passenger | Interactive Eco-Wallet, ride logging, challenges, perk vouchers, city leaderboard |
| `/driver` | Driver | Authenticated shift management, offline-queued GPS telemetry, occupancy reporting |
| `/portal` | Depot & Authority | Unified portal (`?tab=ops` Depot Ops + `?tab=command` Authority Command Center) |
| `/impact` | Civic Planners | Pilot metrics, SDG alignment, operational savings |
| `/demo` | Judges / Walkthrough | Interactive 15-second end-to-end scenario playback |
| `/about` | Everyone | Platform narrative and inclusion stack |

Legacy `/depot` and `/authority` paths redirect to `/portal`.

---

## Scripts

| Command | Description |
| :--- | :--- |
| `bun run dev` | Start Vite + TanStack Start dev server on port `8080` |
| `bun run build` | Production build via Vite + Cloudflare/Nitro |
| `bun run preview` | Preview production build |
| `bun run typecheck` | Run TypeScript typechecking (`tsc --noEmit`) |
| `bun run lint` | Run ESLint across the repository |
| `bun run lint:fix` | Auto-fix ESLint & Prettier formatting issues |
| `bun run format` | Format codebase with Prettier |
| `bun test` | Run unit tests (`live-fleet`, `twilio-webhook`, `sms-engine`, `anomaly`) |
| `bun run check` | Run `typecheck`, `lint`, and `test` together |
| `bun run db:generate` / `db:migrate` / `db:push` | Drizzle database migration commands |

---

## Architecture Highlights

- **Shared Live-Fleet Rules (`src/lib/live-fleet.ts` & `src/lib/live-fleet.server.ts`)**: Map, SMS, and IVR all enforce the same 60-second GPS freshness and registered-bus validation rules.
- **Public Webhooks (`src/routes/api/public/sms.ts`, `ivr.ts`, `ivr-audio.ts`)**: Verify Twilio HMAC signatures via `src/lib/twilio-webhook.ts` before persisting hashed sessions.
- **Resilient AI Gateway (`src/lib/ai.server.ts`)**: Uses `LOVABLE_API_KEY` or `GEMINI_API_KEY` when configured, falling back gracefully to local rule-based assistants offline.

---

## Android APKs (Capacitor Shells)

Three Capacitor debug APKs load the published web app (`https://project-sarthi.vercel.app/`) directly by role:

| APK | App ID | Start Route |
| :--- | :--- | :--- |
| `sarthi-passenger.apk` | `in.sarthi.passenger` | `/live` |
| `sarthi-driver.apk` | `in.sarthi.driver` | `/driver` |
| `sarthi-depot-admin.apk` | `in.sarthi.depot` | `/portal?tab=ops` |

Build locally into `apks/`:

```bash
./scripts/build-apks.sh
```

Or trigger the **Build Android APKs** GitHub Actions workflow (`.github/workflows/build-apks.yml`) to download the three `.apk` files as workflow artifacts (override the URL with `SARTHI_APP_URL` if needed).
