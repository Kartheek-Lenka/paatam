# PAATAM

> పాఠం (Translation: "Lesson") · **Learn. Practice. Master.**

PAATAM is a production-quality, bilingual (English / Telugu), **source-aware** learning platform for Indian Government Competitive Examinations. It is built around a strict fact-verification policy: content is only surfaced to a learner once it has been verified against an official source, and the platform *never* fabricates previous-year questions, exam dates, cutoffs, or statistics.

## Status

Fully building baseline is in place: types, lint, and production build pass; the database is seeded with a real vertical slice (see below) and pages render live data.

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5.9
- **Styling:** Tailwind CSS v4 (semantic design tokens), `framer-motion`
- **Data:** Prisma 7 + PostgreSQL (via `@prisma/adapter-pg` driver adapter), Docker
- **i18n:** next-intl (`en`, `te`; default `en`)
- **Auth:** custom signed-cookie sessions (HMAC-SHA256), bcryptjs password hashing
- **Validation:** zod

> **Important (Prisma 7):** this project targets the Prisma 7 conventions. `datasource.url` lives in `prisma.config.ts` (not the schema), and the generated client **requires** a driver adapter (`PrismaPg`) passed to the `PrismaClient` constructor (see `src/lib/prisma.ts`).

## Getting started

### 1. Environment

Copy `.env.example` to `.env` and fill in the values. Local development uses PostgreSQL running in Docker:

```bash
docker run -d --name paatam-postgres \
  -e POSTGRES_USER=paatam \
  -e POSTGRES_PASSWORD=paatam_dev_password \
  -e POSTGRES_DB=paatam \
  -p 5433:5432 \
  postgres:16-alpine
```

> Placeholder ports 5432/6379 are commonly occupied by other local services, so PAATAM uses **5433** for Postgres. Adjust `.env` to match your setup.

### 2. Install & generate the client

```bash
pnpm install
pnpm exec prisma generate   # regenerates /src/generated (gitignored)
```

### 3. Initialize the database

```bash
pnpm db:push                # push schema to the database
pnpm db:seed                # load verified vertical-slice seed data
```

### 4. Run

```bash
pnpm dev                    # http://localhost:3000
```

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm lint` / `pnpm typecheck` | Lint / type-check |
| `pnpm db:push` | Push Prisma schema to DB |
| `pnpm db:seed` | Load seed data |
| `pnpm db:studio` | Prisma Studio |
| `pnpm db:migrate` | Create a migration |
| `content:*` (`discover/fetch/parse/map/validate/review/publish`) | Content pipeline jobs (see `src/jobs/content`) |

## Seeded vertical slice

The seed builds a real, connected slice of the product so every core screen can be exercised with verified data:

- **Exam:** APPSC Group II (`appsc-group-2`) → Preliminary + Main stages → pattern → General Studies paper
- **Syllabus:** Syllabus → Version → node tree (Paper → Subject → Topic → Subtopic → Concepts) rendered in the expandable syllabus tree
- **Concepts:** Indian Polity → Constitution → Fundamental Rights → **Article 14 / 19 / 21**, each with full study content (why it matters, core, facts, example, confusion, memory hook), concept relations, and an NCERT textbook reference
- **Questions:** original practice questions (labeled `ORIGINAL_PRACTICE`), factually grounded in the linked concepts, wired into a **Fundamental Rights concept mock test**
- **Users:** `admin@paatam.dev` and `user@paatam.dev` (password `password123`)

## Content policy

See [docs/SOURCE_POLICY.md](docs/SOURCE_POLICY.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). In short: no fabricated data; everything is tagged with verification status and `NEEDS_REVIEW` until confirmed from an official source.

## Project layout

```
prisma/            schema, seed, config (Prisma 7)
src/
  app/[locale]/    App Router pages per locale
  app/api/         Route handlers (search, mock-attempts)
  components/      UI + shell components
  i18n/            next-intl routing / navigation
  lib/             prisma client, auth, actions, queries
  jobs/content/    content pipeline (referenced by content:* scripts)
  generated/       Prisma client (gitignored)
messages/          en.json / te.json
```
