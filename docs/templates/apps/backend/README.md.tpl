# {{appName}} — Backend API

> **{{shortDescription}}** · Version `{{version}}`

NestJS + Mongoose REST API for **{{appName}}**, reading shared application metadata from [`../../app.config.json`](../../app.config.json).

## Configuration

Copy `.env.example` to `.env`:

```sh
cp .env.example .env
```

Local dev listens on `http://localhost:{{ports.backend}}` from [`../../app.config.json`](../../app.config.json). For production set `APP_URL` to the public API origin and `FRONTEND_URL` to a comma-separated CORS allow-list of dashboard/web origins (runtime values).

## Modules

- `auth` — JWT authentication & registration (`/api/v1/auth`)
- `user` — User profile & admin management (`/api/v1/users`)
- `demo` — Starter CRUD template module (`/api/v1/demo`)

## Commands

```sh
pnpm start:dev   # Watch mode (http://localhost:{{ports.backend}}, Swagger at /api-docs)
pnpm build       # Build dist/
pnpm test        # Run unit tests
pnpm test:e2e    # Run e2e tests
```
