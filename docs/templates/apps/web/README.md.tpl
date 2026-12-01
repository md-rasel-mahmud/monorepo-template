# {{appName}} — Storefront & Demo Landing

> **{{shortDescription}}** · Version `{{version}}`

Next.js 16 demo landing & storefront app for **{{appName}}**, reading shared application metadata from [`../../app.config.json`](../../app.config.json).

## Configuration

Copy `.env.example` to `.env`:

```sh
cp .env.example .env
```

Local dev uses port `{{ports.web}}` from [`../../app.config.json`](../../app.config.json). For production set `NEXT_PUBLIC_DASHBOARD_URL` before building, e.g. `https://app.example.com` (build-time value).

## Commands

```sh
pnpm dev          # Start dev server (http://localhost:{{ports.web}})
pnpm build        # Build Next.js app
pnpm check-types  # Run Next typegen + TypeScript check
pnpm lint         # Run ESLint
```
