# Source / fact-verification policy

PAATAM's core promise is that learners are never shown fabricated or unsubstantiated competitive-exam content. Every factually-loaded record carries a verification status, and nothing reaches a learner until it is confirmed against an official source.

## Hard rules

1. **No fake data.** Never invent previous-year questions, exam dates, cutoffs, merit lists, question papers, or statistics.
2. **Provenance is mandatory.** Anything factual must trace back to a `SourceDocument` / `SourceOrganization` with an official URL (`*.gov.in`, `psc.ap.gov.in`, `ncert.nic.in`, etc.).
3. **Verification gates the UI.** Records default to `NEEDS_REVIEW` and move to `VERIFIED` only after a human confirms against the official source. Unverified content is not shown to learners as authoritative.

## Status lifecycle

```
NEEDS_REVIEW ──(review)──▶ UNVERIFIED ──(confirm)──▶ VERIFIED
```

- `NEEDS_REVIEW` — candidate content from a promising, but not-yet-confirmed, source.
- `UNVERIFIED` — known real, but awaiting official confirmation (surfaced with a "Review Pending" badge).
- `VERIFIED` — confirmed against an official source; eligible for learner-facing display, practice `VERIFIED` filters, and mock questions.

## What the seed contains

The current seed (`prisma/seed.ts`) intentionally contains **only**:

- **Real structural knowledge** — exam names, conducting bodies, official URLs, syllabus shape, Constitution facts (e.g. Article 14/19/21 content). These are tagged for re-verification against the linked official portals.
- **Original practice questions** — created for PAATAM and labeled `ORIGINAL_PRACTICE`, factually grounded in the linked concept with a source reference. They are **not** claimed to be past exam questions.

It contains **no** fabricated PYQs, exam dates, cutoffs, or statistics.

## Practice & PYQ handling

- `Question.type = 'REAL_PYQ'` is reserved for questions sourced from official question papers. The platform only sets this after a verified paper is ingested; the syllabus UI only shows "PYQ available" for such questions.
- `ORIGINAL_PRACTICE` questions are clearly labeled so learners are never misled about the provenance.

## Current affairs

`CurrentAffair` rows default to `UNVERIFIED` / `isPublished=false` and are listed under a "Manual curation — review pending" banner until curated from official releases.

## Verification of exam dates & cutoffs

Dates, cutoffs, and marks are only displayed after `lastVerifiedAt` is populated from the official notification; otherwise the UI shows "Not available from a verified source yet."
