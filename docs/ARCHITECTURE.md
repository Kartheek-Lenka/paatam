# Architecture

PAATAM is a Next.js 16 (App Router) application with a PostgreSQL data layer, bilingual UI, and a fact-verified content pipeline. This document describes the current baseline and the architecture it establishes.

## High-level flow

```
Browser
  │  (Next.js App Router, server components by default)
  ▼
src/app/[locale]/...
  │  next-intl (en/te) wraps every route
  │  AppShell provides sidebar / topbar / bottom-nav / search / theme
  ▼
src/lib/queries/*        (data-access helpers; React `cache`/`unstable_cache`)
src/lib/prisma.ts        (PrismaClient singleton + PrismaPg driver adapter)
  ▼
PostgreSQL  (Docker, paatam-postgres :5433)
```

Client interactivity stays in leaf components (`practice-questions`, `mock-runner`, `syllabus-tree`, auth forms, shell). Server components perform DB reads and pass serializable props down.

## Routing & i18n

- All user-facing routes live under `src/app/[locale]/`.
- `src/i18n/routing.ts`, `request.ts`, `navigation.ts` + `src/middleware.ts` implement next-intl locale detection (default `en`).
- `generateStaticParams` in the layout emits `en`/`te`; pages call `setRequestLocale` and use `getTranslations`.
- Message files: `messages/en.json`, `messages/te.json`.

Key user routes:

| Route | Purpose |
| --- | --- |
| `/` | Home dashboard (greeting, selected exam, next steps, continue learning) |
| `/exams` · `/exams/[slug]` | Exam catalogue + detail |
| `/syllabus/[examSlug]` | Interactive syllabus tree (`SyllabusTree`) |
| `/learn/[subject]/[topic]/[concept]` | Concept learning page (core of the product) |
| `/practice` | Practice with modes (quick / PYQ / revision / mixed) |
| `/mocks` · `/mocks/[slug]` | Mock catalogue + timed mock runner |
| `/textbooks` · `/current-affairs` | Curated reference content |
| `/revision` · `/mistakes` · `/profile` | Personal study state |
| `/auth/login` · `/auth/signup` | Authentication |

API routes:

| Route | Purpose |
| --- | --- |
| `POST /api/mock-attempts` | Server-side scoring + persistence of a mock attempt |
| `GET /api/search?q=&lang=` | Global search palette source |

## Data layer

- **Prisma 7** with `prisma-client-js` generated to `src/generated/prisma` (gitignored; regenerate with `pnpm exec prisma generate`).
- A **driver adapter is mandatory** in Prisma 7: `src/lib/prisma.ts` constructs `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })` and exposes a singleton.
- `prisma.config.ts` holds `datasource.url` (from `DATABASE_URL`) and the seed command.
- The schema is deliberately normalized to model exams, syllabi, textbook books, concepts, questions, attempts, revision, mistakes, notes/bookmarks, revenue-agnostic study-plan, current affairs, and audit/ingestion.

## Auth

- Cookie-based sessions: `src/lib/auth.ts` signs a JSON payload (sub, role, exp) with HMAC-SHA256 using `AUTH_SECRET`; 7-day TTL; `httpOnly`, `sameSite=lax`.
- `createSession` / `destroySession` / `getSession` (cached) / `requireUser` / `requireRole` helpers.
- Server actions in `src/lib/actions/auth.ts` (zod-validated signup/login/logout) return i18n `errorKey` strings; `src/components/auth-form.tsx` binds them via `useActionState`.

## Verification / content semantics

Content enters the system through the pipeline under `src/jobs/content/*` (referenced by `pnpm content:*`). Nothing is presented to a learner as authoritative until its `VerificationStatus` is `VERIFIED`; until then it carries `NEEDS_REVIEW`. See `docs/SOURCE_POLICY.md`.

## Design system

- `src/app/globals.css`: Tailwind v4 semantic tokens (`background`, `foreground`, `surface`, `muted`, `border`, `primary`, `secondary`, `accent`, `success`, `warning`, `error`, `ring`), dark-variant, reduced-motion, reading measure.
- `src/components/ui/*`: button, card, badge, input, breadcrumbs, empty-state, progress-bar, skeleton.
- `src/components/shell/*`: AppShell, sidebar, global search, language & theme toggles.
- `src/components/theme-provider.tsx`: light / dark / system with `localStorage` persistence.

## Production notes

- Build uses Turbopack; the generated Prisma client requires resolving its internal runtime packages, so `@prisma/client-runtime-utils` is declared as a direct dependency (pnpm strict `node_modules`).
- Runs as server-side components wherever DB/state is needed; mock scoring is done server-side so correct answers never reach the client during a test.
