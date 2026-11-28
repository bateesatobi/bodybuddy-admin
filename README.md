# Boda Buddy — Admin

Independent React + Vite admin dashboard for Kampala ops / SOS.

## Setup

```bash
cd admin
pnpm install
pnpm dev
```

Open http://localhost:5173

## Scripts

- `pnpm dev` — Vite dev server
- `pnpm build`
- `pnpm typecheck`
- `pnpm lint`

## Deploy (Render)

Static site settings:

- **Build command:** `pnpm install --frozen-lockfile && pnpm run build`
- **Publish directory:** `dist` (Vite output — not `build`)

SPA rewrites are in `render.yaml` (`/*` → `/index.html`).

## Notes

- Design tokens / mock data live in `packages/` inside this project (self-contained).
- Login: any email/password, then two-step code `123456`.
- UI directions HTML: `design/Boda Buddy — UI Directions.html`
