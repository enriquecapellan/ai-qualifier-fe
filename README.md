# AI Qualifier — Frontend

A Next.js app that lets users onboard their company by domain, automatically generates an ICP, and qualify prospects with real‑time progress via WebSockets.

## Tech Stack

- Next.js (App Router), React 19
- Axios (API), react-hook-form + Zod (forms/validation)
- socket.io-client (real-time progress)
- Tailwind CSS

## Requirements

- Node.js 20+
- Yarn (recommended)
- A running backend API at `http://localhost:4000`

## Setup

1. Install

```bash
yarn
```

2. Env
   Create `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=ws://localhost:3000
```

3. Run

```bash
yarn dev
```

Open http://localhost:3000.

## App Flow

- Auth: login/signup; token stored in `localStorage` and sent via Axios interceptor.
- Onboarding: if no company exists, a blocking modal requests a domain and connects via WebSocket for progress.
- ICP: fetched for the user’s company and displayed in the dashboard.
- Prospects: qualify domains via modal (comma-separated). View details (explanation + enriched data), and “Regenerate” a single prospect.

## Important Commands

```bash
yarn         # install
yarn dev     # start dev server
yarn build   # build
yarn start   # run production build
```

## Project Structure (key parts)

```
src/
  app/
    login/ signup/ dashboard/
    page.tsx            # entry; handles onboarding redirect
    providers.tsx       # Auth provider
  components/
    onboarding-modal.tsx
    qualify-prospects-modal.tsx
    prospect-details-modal.tsx
    key-value-view.tsx  # renders objects as labeled rows, arrays as badges
    ui/                 # button, input, card, tabs, spinner, status-badge
  lib/
    api/                # axios instance + endpoints (auth, companies, icps, prospects)
    contexts/           # Auth context
    services/           # websocket.ts
    types/              # Company, ICP, Prospect, User
```

## Decision Rationale

- Next.js App Router: Provides a production-ready React framework with built-in server-side rendering, routing, API routes, and performance optimizations, enabling faster development and better scalability.
- Axios interceptor: central token injection + 401 handling (redirect to `/login`).
- react-hook-form + Zod: robust validation (e.g., domain regex), minimal boilerplate.
- socket.io-client: real-time onboarding progress without polling.
- Blocking onboarding modal: ensures data model is valid before dashboard access.
- Modular UI: Ensures a consistent design system with reusable components, minimizing code duplication and accelerating development.
- Prospect regenerate: reuses the same qualification endpoint with a single domain — simpler backend contract.

## Troubleshooting

- No WS updates: verify `NEXT_PUBLIC_WS_URL` and backend socket is running with valid token.
- 401s: token missing/expired; you’ll be redirected to `/login`.
- ICP missing: it’s generated during company creation.
