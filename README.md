# ReCore

Next.js (App Router) + TypeScript + Tailwind + PostgreSQL (Prisma).

## Architecture rules (read before adding code)

The app is a single Next.js project, but the business logic is kept **out of
pages and route files** so it can be moved into a standalone Express server
later with almost no changes.

```
src/
  server/            Framework-agnostic business logic. NO imports from "next/*" or "react".
    config.ts          Typed env access
    db.ts              Prisma client
    errors.ts          AppError, NotFoundError, ConflictError, ...
    auth/              password hashing, session tokens
    services/          One file per domain: categories.ts, brands.ts, products.ts, users.ts, ...
    storage/           External storage (Cloudinary)
    validation/        Zod schemas, shared by forms and services
    utils/             Pure helpers (slugify, ...)
  lib/               Next.js glue: cookies, session reading, auth guards, form-state helpers
  app/               Pages, layouts, route handlers, server actions. THIN: parse input,
                     call a service in src/server, revalidate, redirect.
  components/        UI components (ui/ = primitives, admin/ = admin-only)
```

Rules:

1. **Pages, server actions and route handlers never talk to Prisma directly.**
   They call a function in `src/server/services/*`.
2. **`src/server/**` must not import `next/*`, `react`, `cookies()`, `redirect()`, etc.**
   Those belong in `src/lib` or `src/app`. If a service needs the current user, the
   caller passes it in as an argument.
3. **Validate every input with a Zod schema from `src/server/validation`** before it
   reaches a service. Services trust their typed arguments, and throw `AppError`
   subclasses for expected failures (not found, conflict).
4. **Authorization is checked at the boundary** (`requireAdmin()` in `src/lib/auth.ts`)
   in every server action and route handler, not only in the UI or the proxy.
5. **One responsibility per file**, small modules, no copy-pasted logic. Shared UI goes
   in `src/components/ui`.
6. Prices are whole BDT (`Int`). Never use floats for money.

Moving to Express later: copy `src/server/` into the new project, replace the Next
actions/pages' calls with Express route handlers that call the same services, and swap
`src/lib` (cookies/session) for Express middleware. The services and schemas do not change.

## Daily development (no Docker needed)

1. Create a free Neon project and copy its connection string.
2. `cp .env.example .env` and fill in the values (see comments in the file).
3. Install, migrate, seed, run:

```bash
npm install
npm run db:migrate   # creates tables (first run asks for a migration name)
npm run db:seed      # sample data + the admin user from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev
```

Admin panel: http://localhost:3000/admin (log in with the seeded admin).

## Local Postgres with Docker (optional)

```bash
npm run docker:db    # starts Postgres on localhost:5432
```

Use `DATABASE_URL="postgresql://shop:shop@localhost:5432/shop"` in `.env`.

## Production-like run / deploy

```bash
npm run docker:up    # db + migrations + app on http://localhost:3000
```

On a VPS: copy the repo, set a real Postgres password in `docker-compose.yml`
(or point `DATABASE_URL` at Neon and drop the `db` service), set `SESSION_SECRET`
and the other env vars, then run the same command.

## Useful scripts

| Script | Purpose |
|---|---|
| `npm run db:migrate` | Create/apply a dev migration |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed sample data and the admin user |
| `npm run db:studio` | Browse data in Prisma Studio |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests for the server layer |
