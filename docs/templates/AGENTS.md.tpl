# AGENTS.md

pnpm + Turborepo monorepo starter boilerplate for **{{appName}}** (E-Commerce).

## Map of the repo

- `app.config.json` — Root application info (`appName`, `slug`, `description`, `shortDescription`, `version`, `author`, `website`, `email`, `ports`, `seedUsers`) shared across all apps.
- `apps/backend` — NestJS v9 API (pkg `backend`, port `{{ports.backend}}`, Swagger `/api-docs`) with `auth`, `user`, and `demo` starter modules.
- `apps/dashboard` — React 19 + Vite 7 dashboard (pkg `dashboard`, port `{{ports.dashboard}}`).
- `apps/web` — Next.js 16 demo landing / storefront app (pkg `web`, port `{{ports.web}}`).
- `packages/ui` — Shared `@repo/ui` component library.
- `packages/eslint-config`, `packages/typescript-config` — Shared monorepo configs.

## App metadata (from `app.config.json`)

- **Name**: {{appName}} (`{{slug}}`)
- **Tagline**: {{shortDescription}}
- **Description**: {{description}}
- **Version**: `{{version}}`
- **Author**: {{author}}
- **Website**: {{website}}
- **Email**: {{email}}
- **Ports**: web `{{ports.web}}`, dashboard `{{ports.dashboard}}`, backend `{{ports.backend}}`

## Commands

- `pnpm dev` at root runs **all** dev servers through Turborepo's TUI (left task list, right logs; `--ui=tui` in `turbo.json`). Use `pnpm dev:stream` for plain prefixed logs (CI/piped output). To run one app, filter: `pnpm --filter backend start:dev`, `pnpm --filter dashboard dev`, or `pnpm --filter web dev`.
- `pnpm --filter dashboard typecheck` — dashboard-only script; not wired into turbo's `check-types`. `pnpm build` / `pnpm lint` / `pnpm check-types` at root run turbo across packages.

## Setup gotchas

- Environment templates exist in `.env.example`, `apps/backend/.env.example`, `apps/dashboard/.env.example`, and `apps/web/.env.example`.
- Local listener ports come only from `app.config.json` (`ports.web`, `ports.dashboard`, `ports.backend`). No `.env` file sets a port: backend listens on `ports.backend`, Vite uses `ports.dashboard`, and the Next.js wrapper uses `ports.web`.
- Production public URLs are full origins in env: backend `APP_URL` and comma-separated `FRONTEND_URL` (CORS allow-list), dashboard `VITE_API_BASE_URL` (include `/api/v1`), web `NEXT_PUBLIC_DASHBOARD_URL`. `VITE_*` / `NEXT_PUBLIC_*` are build-time values; backend vars are runtime.
- Backend uses Mongoose (`MONGODB_URL` in `apps/backend/.env.example`).
- On first start the seeder (`src/seeder/database-seeder.service.ts`) creates configured seed users from `app.config.json` → `seedUsers` if they don't exist: {{seedUsers.summary}}.
- `MASTER_PASSWORD` (default `RH@1234` in `.env.example`) bypasses bcrypt and logs in as any user.
- Dashboard API base URL is derived from `ports.backend` in `apps/dashboard/src/config/app.config.ts` (`http://localhost:{{ports.backend}}/api/v1`).

## Known landmines

- Backend `lint` script: ESLint 10 is installed in `apps/backend` (`eslint.config.mjs` exists, check before relying on it).
- Backend i18n `en`/`bn` keys are minimal starter stubs.
- Duplicate dirs `common/decorator/` and `common/decorators/` both exist in `apps/backend/src`.
- Backend TS is **non-strict** (`strictNullChecks:false`), though `packages/typescript-config` is strict.

## Formatting

- Style differs by app: dashboard uses no-semis + Prettier Tailwind plugin (`cn`/`cva`); backend uses semis with defaults. Format within the app you touch; never run root `pnpm format` across the repo.

## Generated artifacts

- Backend regenerates `apps/backend/docs.yaml` (Swagger/OpenAPI) on every startup and serves `/api-docs`.
- This markdown and every other project `.md` is generated from `docs/templates` + `app.config.json`. Never edit the generated files directly: edit the matching `docs/templates/**/*.md.tpl` template, then run `pnpm docs:sync`. `pnpm docs:check` (part of `pnpm lint`) fails when docs drift from the config.

## UI & Frontend Standards (Strict Requirements)

- **Feature-Based Architecture**: Organize dashboard business logic by feature under `apps/dashboard/src/features/<feature>/` (`schemas.ts`, `config.ts`, `hooks/`, `components/`, `index.ts`). Keep `apps/dashboard/src/pages/` as thin route entry components that compose feature hooks and views.
- **Shared Utility Components First**: Always use existing shared components under `apps/dashboard/src/components/common/` (`ServerDataTable`, `ClientDataTable`, `FormInput`, `FormModal`, `ConfirmDialog`) instead of duplicating raw tables, forms, or modal markup.
- **Backend Pagination for User/Collection Tables**: All user-related tables (Admins, Users) and growing collections MUST use backend pagination (`page`, `limit`, `search`, `status`, `sortBy`, `sortOrder` returning `{ items, meta: { page, limit, total, totalPages }, stats }`) paired with `ServerDataTable` on the frontend.
- **Single Account Status Enum**: Manage user/admin account status exclusively through the `status` (`Status`) enum (`ACTIVE`, `INACTIVE`, `BANNED`). Do not introduce redundant boolean flags such as `isActive`.
- **Dynamic App Metadata**: Never hardcode app names or brand strings in code, HTML, or i18n JSON files. Always read from `app.config.json` (`APP_CONFIG` / `APP_INFO`) and pass `{{appName}}` interpolation to i18n strings.
- **Shadcn Select Only**: NEVER use native HTML `<select>` and `<option>`. Always import and use `@repo/ui/select` (`Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectItem`).
- **No Native Alert/Confirm**: NEVER use `window.alert()`, `window.confirm()`, `alert()`, or `confirm()`. Always use `@repo/ui/alert-dialog` / `Dialog` for confirmations and `sonner` (`toast.success` / `toast.error`) for notifications.
- **100% Complete Translations**: All user-facing strings must have entries in both `apps/dashboard/src/lib/i18n/en.json` and `apps/dashboard/src/lib/i18n/bn.json`. Never leave raw untranslated keys.
- **Standard Data Table Layout**: Do NOT render duplicate page-level title/subtitle headers, Add buttons, or summary stats cards above table pages — place `title`/`description` on the left of `ServerDataTable` / `ClientDataTable` (hiding `description` on mobile) and keep search (left, `flex-1`) + icon-only Filter trigger (opening a right-side `@repo/ui/sheet` drawer) + Add button (`+` icon-only on mobile, full text on `sm:`+) + extra actions (CSV export/import) on the same horizontal row. On desktop (`md:`+), wrap `<Table>` in `overflow-hidden rounded-xl border bg-background`; on mobile (`< md`), render rows as structured `DataTableMobileCard` cards (header with `#N` index badge, primary title, and `...` actions dropdown; 2-column recessed details panel). Keep the footer on a single compact line with rows-per-page immediately to the left of icon-only pagination controls.
- **No Redundant Icon Margin Inside Buttons**: NEVER add `mr-*` or `ml-*` margin classes (e.g. `mr-2`, `mr-1.5`, `ml-2`) to icons inside `@repo/ui/button` — `Button` already applies built-in `gap` spacing between icons and label text.
- **No Unrequested Decorative Icons (Sparkles / Dot / Pulsing Dot)**: NEVER use `Sparkles`/`Sparkle` icons, decorative dot icons, or pulsing/pinging dot indicators (`animate-pulse` / `animate-ping` dots) on your own — only include them if the user explicitly requests them.
- **Zod Resolvers**: Avoid `.default(...)` in Zod schemas when paired with `zodResolver` to prevent `z.input` vs `z.infer` typing mismatch; use `useForm({ defaultValues: ... })` instead.
