# Shuttlecock Showdown Scoreboard

Real-time badminton scoreboard for BK Benátky tournaments. Displays live scores across five courts, overall match standings, and dedicated views for streaming and court-side displays. Score data is synced through Firebase Firestore so every screen updates instantly.

## Features

- **Main scoreboard** (`/`) — multi-court layout with match title, overall team scores, per-court set/score display (with per-court name overrides), and sponsor area
- **Per-court admin** (`/admin/:courtId`) — password-protected controls for scoring, server tracking, player positions (singles/doubles), match timer, and per-court team name overrides
- **Global admin** (`/admin`) — manage match metadata (title, round, team names, logos), partner/sponsor logos from local `assets/` files, overall scores, and court summaries
- **All courts view** (`/allCourts`) — compact stacked scoreboard of all 5 courts for a full-HD monitor
- **Stream overlay** (`/stream/:courtId`) — transparent overlay for OBS; uses per-court name overrides when set; overall match score can be hidden via `?showOverallScore=0`
- **Sponsor stream overlay** (`/stream/sponsors`) — separate OBS browser source that rotates enabled partner logos from `/admin` (independent from the score overlay)
- **Perimeter display** (`/perimeter/:courtId`) — compact white strip for 192px-tall perimeter screens; same score layout as stream overlay
- **Single court view** (`/court/:courtId`) — full-screen display for one court

Supported court IDs: `court1`, `court2`, `court3`, `court4`, `court5`.

## Tech stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Radix UI)
- [Firebase](https://firebase.google.com/) — Firestore for real-time data, Hosting for deployment
- [React Router](https://reactrouter.com/) for routing

## Getting started

### Prerequisites

- Node.js 18+ and npm
- A Firebase project with Firestore enabled

### Setup

```sh
git clone <YOUR_GIT_URL>
cd shuttlecock-showdown-scoreboard
npm install
```

Copy the environment template and fill in your Firebase config:

```sh
cp .env.example .env
```

Set the `VITE_FIREBASE_*` variables in `.env` to match your Firebase project (Project Settings → Your apps → Web app config).

### Development

```sh
npm run dev
```

The app runs at `http://localhost:5173` by default.

### Build

```sh
npm run build
```

Output is written to `dist/`.

### Test

```sh
npm run test
```

### Lint

```sh
npm run lint
```

## CI

GitHub Actions runs `npm run test` and `npm run build` on pushes and pull requests to `main`/`master`.

## Deployment

The project is configured for [Firebase Hosting](https://firebase.google.com/docs/hosting). The hosting site is `badminton-benatky` (Firebase project: `badminton-benatky-scoreboard`).

The Firebase **CLI** is `firebase-tools` (a dev dependency). Do not confuse it with the `firebase` npm package, which is only the client SDK used in the app.

First-time setup:

```sh
npm install
npx firebase login
```

Deploy hosting (builds the app, then uploads `dist/`):

```sh
npm run deploy:hosting
```

Full deploy (hosting + Firestore rules/indexes + storage rules):

```sh
npm run deploy
```

Firestore rules and indexes only:

```sh
npm run deploy:firestore
```

You can also run CLI commands directly via `npx`, e.g. `npx firebase deploy --only hosting`.

## Admin access

Admin panels are protected by passwords stored in Firestore:

- **Global admin** (`/admin`) — password in the `admin/global` document
- **Per-court admin** (`/admin/court1` … `/admin/court5`) — password in the corresponding `admin/{courtId}` document

Set these passwords directly in the Firebase console or via a one-time script before first use.

## Team name overrides

Global team names are set in `/admin` and shown in the overall score header. Per-court overrides (set in `/admin/:courtId` or global admin court cards) apply to:

- Each court panel on the main scoreboard (`/`)
- The single-court display (`/court/:courtId`)
- The stream overlay (`/stream/:courtId`)

The overall score section at the top of `/` always uses global team names and logos.

## Stream overlay settings

Control the overall match score footer on the stream overlay with a query parameter:

- `/stream/court1?showOverallScore=0` — hide overall score
- `/stream/court1?showOverallScore=1` — show overall score (default when omitted)
- Accepted values: `0`/`1`, `true`/`false`, `yes`/`no`, `on`/`off` (case-insensitive)

The same `showOverallScore` query parameter works on `/perimeter/:courtId`.

## Sponsor stream overlay

Dedicated browser source for rotating partner logos (not combined with the per-court score overlay):

- `/stream/sponsors` — shows one enabled sponsor logo at a time with a fade transition (transparent background by default)
- Enabled logos and labels are configured in **Globální administrace** → **Partneři / sponzoři** and stored on the global `match/global` Firestore document. The same enabled set drives the sponsor footer on `/` and `/dashboard/v1`.

Query parameters (same style as the score stream overlay):

- `background` — `transparent` (default) or `white`
- `rotationMs` — rotation interval in milliseconds (default `3000`, minimum `500`, maximum `120000`)

Examples:

- `/stream/sponsors?background=transparent`
- `/stream/sponsors?rotationMs=5000`

Control the page background with the `background` query parameter:

- `/perimeter/court1?background=transparent` — transparent background (default for `/stream/:courtId`)
- `/perimeter/court1?background=white` — white background (default for `/perimeter/:courtId`)
- `/stream/court1?background=white` — white background instead of transparent
- Accepted values: `white`/`transparent`, `1`/`0`, `opaque`/`clear`

## Project structure

```
src/
├── components/       # UI components (scoreboard, admin panels, stream overlay)
│   └── admin/        # Admin-specific components (court tracker, timer, etc.)
├── hooks/            # Firestore subscriptions and state hooks
├── lib/              # Firebase init, match parsing, court helpers, tracker rules
├── pages/            # Route entry points
├── constants/        # Court IDs, Firestore paths, defaults
└── types/            # Shared TypeScript types
```

## Routes

| Path | Description |
|------|-------------|
| `/` | Main multi-court scoreboard |
| `/allCourts` | Compact stacked view of all courts (1080p) |
| `/admin` | Global match administration |
| `/admin/:courtId` | Per-court scoring and controls |
| `/stream/sponsors` | Rotating sponsor logos for OBS |
| `/stream/:courtId` | Transparent stream overlay |
| `/perimeter/:courtId` | Perimeter strip display (192px, white) |
| `/court/:courtId` | Single-court full-screen display |
