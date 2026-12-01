# {{appName}}

> [!IMPORTANT]
> **To update your information across the whole application and this `README.md`:** change the root config file [`app.config.json`](./app.config.json), then run `pnpm docs:sync` in the project root. That regenerates every generated document from the config, including this file.
>
> - `pnpm docs:sync` — sync the updated config to all docs
> - `pnpm docs:check` — verify nothing is stale (also runs inside `pnpm lint`)
>
> For wording/layout changes, edit the `docs/templates/**/*.md.tpl` files; direct edits to generated `.md` files are overwritten.

> **{{shortDescription}}** · Version `{{version}}`

{{description}}

## Application Info (Root Config)

Application metadata is centralized in [`app.config.json`](./app.config.json) and shared across `apps/backend`, `apps/dashboard`, and `apps/web`:

```json
{{config.json}}
```

- **App Name**: `{{appName}}`
- **Slug**: `{{slug}}`
- **Tagline**: `{{shortDescription}}`
- **Description**: {{description}}
- **Version**: `{{version}}`
- **Author**: `{{author}}`
- **Website**: `{{website}}`
- **Email**: `{{email}}`
- **Ports**: web `{{ports.web}}` · dashboard `{{ports.dashboard}}` · backend `{{ports.backend}}`

## Demo Credentials

Seeded on first backend startup from [`app.config.json`](./app.config.json) → `seedUsers`:

{{seedUsers.table}}

Change these values in `app.config.json`, then run `pnpm docs:sync` to update this table. Existing database users are not overwritten by the seeder; remove them (or use a fresh database) to apply changed credentials.

## Ports

App ports are defined only in [`app.config.json`](./app.config.json) under `ports` — `.env` files do not set them.

| App | Config key | Port |
| --- | --- | --- |
| `apps/web` | `ports.web` | `{{ports.web}}` |
| `apps/dashboard` | `ports.dashboard` | `{{ports.dashboard}}` |
| `apps/backend` | `ports.backend` | `{{ports.backend}}` |

Change the values in `app.config.json`, then restart `pnpm dev` (and run `pnpm docs:sync` to update this README).

## Production Domains

`app.config.json` ports control the local ports each app binds to. On a real domain, set full public URLs through environment variables; these override the `localhost` fallbacks:

| App | Env var | Example |
| --- | --- | --- |
| Backend | `APP_URL` | `https://api.example.com` |
| Backend (CORS) | `FRONTEND_URL` | `https://app.example.com,https://example.com` |
| Dashboard | `VITE_API_BASE_URL` | `https://api.example.com/api/v1` |
| Web | `NEXT_PUBLIC_DASHBOARD_URL` | `https://app.example.com` |

`VITE_*` and `NEXT_PUBLIC_*` are baked in at **build time** — set them before `pnpm build`. Backend variables are read at **runtime**. `FRONTEND_URL` is a comma-separated CORS allow-list, so include every dashboard and web origin you use.

## Apps & Packages

- `apps/backend` — NestJS + Mongoose API (`port {{ports.backend}}`, Swagger at `/api-docs`) with `auth`, `user`, and `demo` starter modules
- `apps/dashboard` — React 19 + Vite 7 admin dashboard (`port {{ports.dashboard}}`) with Redux Toolkit, RTK Query, Tailwind CSS, and EN/BN i18n
- `apps/web` — Next.js 16 demo landing / storefront app (`port {{ports.web}}`)
- `packages/ui` — Shared shadcn/ui component library (`@repo/ui`)
- `packages/eslint-config` — Shared ESLint configs
- `packages/typescript-config` — Shared TypeScript configs

## Environment Setup

Each project includes an `.env.example` template:

- Root reference: [`.env.example`](./.env.example)
- Backend: [`apps/backend/.env.example`](./apps/backend/.env.example)
- Dashboard: [`apps/dashboard/.env.example`](./apps/dashboard/.env.example)
- Web: [`apps/web/.env.example`](./apps/web/.env.example)

Copy them before running locally:

```sh
cp apps/backend/.env.example apps/backend/.env
cp apps/dashboard/.env.example apps/dashboard/.env
cp apps/web/.env.example apps/web/.env
```

## Commands

```sh
pnpm install
pnpm dev                        # Run all apps in dev mode
pnpm build                      # Build all apps and packages
pnpm check-types                # Type-check packages & apps
pnpm --filter backend start:dev # Run backend only (port {{ports.backend}})
pnpm --filter dashboard dev     # Run dashboard only (port {{ports.dashboard}})
pnpm --filter web dev           # Run web landing only (port {{ports.web}})
pnpm dev:stream                 # Same as `pnpm dev` but with plain, prefixed logs
```

## Dev terminal UI (TUI)

`pnpm dev` runs every `dev` task through Turborepo's terminal UI: a task list on the
left (`backend#dev`, `dashboard#dev`, `web#dev`) and the selected app's live server
log on the right. It is enabled by `"ui": "tui"` in [`turbo.json`](./turbo.json) and
also passed explicitly by the `dev` script.

| Keybind  | Action                                              |
| -------- | --------------------------------------------------- |
| `↑`/`↓`  | Select the previous/next task (apps' logs)          |
| `j`/`k`  | Same as `↑`/`↓`                                     |
| `/`      | Search/filter the task list                         |
| `h`      | Show/hide the task list                             |
| `p`      | Pin the selected task                               |
| `u`/`d`  | Scroll the logs up/down                             |
| `c`      | Copy the highlighted log selection to the clipboard |
| `m`      | Show all keybinds                                   |

The TUI needs an interactive terminal and a reasonable window size (roughly 80x24 or
larger). When output is redirected (CI, `pnpm dev | tee`, log files, some IDE task
runners), Turborepo silently falls back to streamed logs — use `pnpm dev:stream` there
to keep the familiar `backend:dev:`-style prefixes without the UI.
