<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Noteslify

Noteslify is a single-package T3-style notes app: Next.js 16 (App Router pages plus Pages API routes), React 19, Mantine 10 alpha, tRPC 11 with TanStack Query, next-safe-action, Better Auth, Drizzle ORM on Neon Postgres, Zod 4, Biome 2, and Vitest 5. `package.json` is the source of truth for scripts and versions; `src/theme.ts` is the source of truth for UI tokens.

## Fresh machine setup

Run these from the repo root. `.nvmrc` pins Node 26 and `engine-strict=true` makes installs fail on a different major version.

1. **Install nvm** if `nvm --version` does not work. Use the official installer, then restart the shell (or source your profile):
   ```sh
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
   ```
2. **Select the project Node version:**
   ```sh
   nvm install   # first run only: installs Node 26 from .nvmrc
   nvm use       # activates Node 26 from .nvmrc
   node --version
   ```
   `node --version` must report `v26.x`. If `nvm use` reports the version missing, run `nvm install` again.
3. **Enable pnpm through Corepack:**
   ```sh
   npm install -g corepack   # Node 26 no longer bundles Corepack
   corepack enable
   pnpm install
   ```
   `corepack enable` installs the shims; the first `pnpm` call reads `pnpm@12.30.1` from `packageManager` in `package.json` and downloads it. Use pnpm only; do not mix in npm or yarn.
4. **Configure the environment:**
   ```sh
   cp .env.example .env
   openssl rand -base64 32   # paste into BETTER_AUTH_SECRET
   ```
   Fill every variable in `.env`: `DATABASE_URL` (Neon Postgres), `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` (at least 32 characters), and both the GitHub and Google OAuth client pairs (both providers are required by the schema). `src/env.js` validates these values at startup and build time. When adding a variable, update `src/env.js` and `.env.example` together; never commit `.env`. `SKIP_ENV_VALIDATION=true` exists only for builds without env values, such as Docker builds.
5. **Prepare the database** after filling `DATABASE_URL`:
   ```sh
   pnpm db:migrate   # applies committed migrations in drizzle/
   ```
   Use Neon's direct (non-pooler) connection string for migrations when available. For quick local schema sync without a migration, use `pnpm db:push`.
6. **Start the app:**
   ```sh
   pnpm dev   # http://localhost:3000
   ```

## Commands

| Task | Command |
| --- | --- |
| Dev server | `pnpm dev` (port 3000) |
| Production build and preview | `pnpm build`, then `pnpm preview` (port 3001) |
| Type check | `pnpm typecheck` |
| Lint and format check | `pnpm check:ci` (CI gate), or `pnpm check` |
| Auto-fix lint and format | `pnpm check:fix` |
| Tests (run once) | `pnpm test` |
| Database migrations | `pnpm db:generate`, then `pnpm db:migrate` |
| Database Studio | `pnpm db:studio` |

## Definition of done

Before finishing a change:

- `pnpm check`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.
- Schema changes are made in `src/server/db/schema.ts`; `pnpm db:generate` has been run and the generated files under `drizzle/` are committed.
- User-visible behavior or setup changes are reflected in the README or `.env.example` where relevant.
- Commit messages follow Conventional Commits (for example `feat:`, `fix:`, `chore:`); Release Please reads them.

## Code map

- `src/app/` — App Router layouts, pages, and `providers.tsx` (Mantine, TanStack Query, tRPC, nuqs).
- `src/pages/api/` — Pages API routes: Better Auth catch-all at `api/auth/[...all].ts` and tRPC at `api/trpc/[trpc].ts`. The App Router plus Pages API hybrid is intentional.
- `src/server/actions/` — next-safe-action mutations for notes and workspaces. Use `authActionClient` from `~/lib/safe-action`; it provides `ctx.session` and `ctx.db`.
- `src/server/api/routers/` — tRPC query routers. Use `protectedProcedure` for authenticated reads, return only the current user's rows, and register new routers in `root.ts`.
- `src/server/db/` — Drizzle schema and Neon HTTP client. The client uses `casing: 'snake_case'`; database column names are snake_case while TypeScript fields are camelCase.
- `src/lib/` — shared Zod input schemas (`validation.ts`), auth, env, safe-action setup, action error helpers, and markdown preview utilities. Shared validation schemas keep server actions and tRPC inputs aligned.
- `src/hooks/` — TanStack Query hooks. Reads use tRPC query options; mutations call server actions through `@next-safe-action/adapter-tanstack-query` and invalidate tRPC query paths on success.
- `src/components/` — Mantine components with CSS modules; `src/theme.ts` holds palette, spacing, radii, and component defaults.
- `src/types/` — shared app types. Tests are colocated as `*.test.ts` / `*.test.tsx` and run in Vitest's `node` environment.

## Conventions

- Import from `src/` through the `~/` alias (for example `~/env`, `~/server/db`), not deep relative paths.
- Biome enforces single quotes, space indentation, kebab-case filenames, and no barrel files or `export *` re-exports. Use `type` imports where required by `verbatimModuleSyntax`.
- Read server configuration only through `env` from `~/env` inside `src/`; update `src/env.js` and `.env.example` together when adding a variable.
- Every workspace and note query or mutation must be scoped to the authenticated user (`ctx.session.user.id`); never trust a client-supplied owner ID.
- Use `authActionClient` for new authenticated server actions and `protectedProcedure` for new authenticated tRPC procedures. Keep shared input validation in `src/lib/validation.ts`.
- For library/API questions, check current docs (Context7 in this environment). Do not rely on memory for Next.js, Mantine, tRPC, Drizzle, or Better Auth APIs.

## Releases and CI

Release Please, the daily release train, and CI details are documented in [README.md](./README.md#releases). CI runs `pnpm typecheck` and `pnpm check:ci`; migrations under `drizzle/` are applied automatically on pushes to `main` that touch `drizzle/**`.
