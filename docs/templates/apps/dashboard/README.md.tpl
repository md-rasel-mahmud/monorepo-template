# {{appName}} — Admin Dashboard

> **{{shortDescription}}** · Version `{{version}}`

React 19 + Vite 7 admin dashboard for **{{appName}}**, reading shared application metadata from [`../../app.config.json`](../../app.config.json).

## Configuration

Copy `.env.example` to `.env`:

```sh
cp .env.example .env
```

Local dev uses port `{{ports.dashboard}}` from [`../../app.config.json`](../../app.config.json). For production set `VITE_API_BASE_URL` before building, e.g. `https://api.example.com/api/v1` (build-time value).

## Commands

```sh
pnpm dev        # Start dev server (http://localhost:{{ports.dashboard}})
pnpm build      # Build production bundle
pnpm typecheck  # Run TypeScript check
pnpm lint       # Run ESLint
```
