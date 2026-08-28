# Data model

Authoritative source: `prisma/schema.prisma` (≈40 models + enums). This document is a navigational overview of the main domains. The schema is the source of truth.

## Verification & language enums

- `VerificationStatus`: `NEEDS_REVIEW` → `UNVERIFIED` → `VERIFIED` (content is hidden from learners until verified).
- `Language`: `EN` / `TE`.
- Bilingual content uses paired fields (`name` / `nameTe`) or the `Translation` model for arbitrary strings.

## Exams

- `ExamFamily` → `Exam` (conducting body, official URL, `lastVerifiedAt`)
- `ExamParam` (timeline/age/reservation params), `ExamStage` (Prelim / Mains), `ExamPattern` → `ExamPatternVersion` → `ExamSection` → `ExamPaper`, and `ExamSource` (verified source links).
- `Syllabus` → `SyllabusVersion` → `SyllabusNode` (a `PAPER` / `SUBJECT` / `TOPIC` / `SUBTOPIC` / `CONCEPT` tree; nodes link to the taxonomy below).

## Knowledge taxonomy

```
Subject → Topic → Subtopic → Concept
```

- `Concept` is the atomic learning unit with rich fields: `oneLiner`, `whyItMatters`, `coreContent`, `importantFacts`, `example`, `commonConfusion`, `memoryHook`.
- `ConceptRelation` links concepts (e.g. `PART_OF`, `RELATED_TO`) with a `strength`.
- `LearningContent` (+ `LearningContentVersion`) stores versioned prose bodies.
- `SourceOrganization` → `SourceDocument` → `SourceDocumentVersion` record the verified origin of each fact.

## Books (textbooks)

- `Book` → `BookEdition` → `BookChapter`; chapters carry `readingContent` / `externalUrl` and link back to documents.
- This is where the configured object storage would host self-hosted reading content when usage rights permit.

## Questions & practice

- `Question` (+ `type`: `REAL_PYQ` / `ORIGINAL_PRACTICE`) → `QuestionOption` (indexed) → `QuestionExplanation` (`body`, `whyOthers`).
- `QuestionSource` (provenance) and `QuestionMapping` (which syllabus node it targets).
- `QuestionAttempt` records a single user answer; `PracticeSession` groups a run.

## Study-flow models

- `UserProgress`, `ConceptMastery` (per-concept mastery state)
- `Mistake` (mistake book: category, your/correct answer, count, resolved)
- `RevisionItem` → `RevisionSchedule` (spaced repetition due dates + ratings)
- `Bookmark`, `Note`
- `MockTest` → `MockTestVersion` → `MockQuestion`; `MockAttempt` → `MockAnswer` (scored server-side)

## Current affairs

- `CurrentAffair` (+ `CurrentAffairExam`, `CurrentAffairQuestion`, `CurrentAffairSource`) — always `NEEDS_REVIEW` until curated from official sources.

## User & ops

- `User` (role `USER` / `ADMIN`), `Profile`, `UserExam`, `StudyPlan` → `StudyPlanItem`, `Notification`.
- `Translation` (string-locale mapping), `AuditLog`, `IngestionJob` → `IngestionResult` (content pipeline bookkeeping).

## Key conventions

- `slug` fields are URL-safe and unique (single-segment, e.g. `appsc-group-2`, not `appsc/group-2`).
- `*Te` columns hold the Telugu variant; otherwise fall back to the English value at the query layer.
- Foreign keys use `onDelete` policies chosen to keep references intact (e.g. `SetNull` for optional source links, `Cascade` for owned children).
