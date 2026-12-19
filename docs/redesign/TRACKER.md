# Interviewify master task tracker

Synchronized with `docs/handover/TASK-TRACKER.md`, which holds requirements, evidence and next actions per ID.
Only VERIFIED counts. **53 of 54 verified (98.1%).** T30 cleanup awaits final owner approval. Owner decisions: `docs/handover/OWNER-DECISIONS.md`.

## Tasks

| ID | Task | Status |
|---|---|---|
| T01 | Frontend matches the new API contracts | VERIFIED |
| T02 | Restart the outdated API and run current code | VERIFIED |
| T03 | Intermittent dashboard verification failure | VERIFIED |
| T04 | Frontend dependency upgrade and vulnerabilities | VERIFIED |
| T05 | NuGet on .NET 10, no vulnerabilities | VERIFIED |
| T06 | Query parameters: backend | VERIFIED |
| T07 | Query parameters: frontend, URL as source of truth | VERIFIED |
| T08 | Draft seeder (development only, idempotent) | VERIFIED |
| T09 | Run the seeder on the local database | VERIFIED |
| T10 | Update integrity and data-loss prevention | VERIFIED |
| T11 | Status codes, Arabic messages, errors | VERIFIED |
| T12 | Security fixes | VERIFIED |
| T13 | Arabic-only, RTL, database content | VERIFIED |
| T14 | Study mode | VERIFIED |
| T15 | Practice, review, learning progress | VERIFIED |
| T16 | Curriculum ("browse by technology") redesign | VERIFIED |
| T17 | Visual identity, responsive, WCAG 2.2 AA | VERIFIED |
| T18 | Impeccable doctor, audit, critique, polish, 69 findings | VERIFIED |
| T19 | Architecture 1: backend architecture | VERIFIED |
| T20 | Architecture 2: frontend architecture | VERIFIED |
| T21 | Architecture 3: module and feature organization | VERIFIED |
| T22 | Architecture 4: naming conventions | VERIFIED |
| T23 | Architecture 5: coding standards and `AGENTS.md` | VERIFIED |
| T24 | Architecture 6: views, hooks, services, utils, shared | VERIFIED |
| T25 | ESLint with no suppressions | VERIFIED |
| T26 | Backend automated tests | VERIFIED |
| T27 | Frontend and end-to-end tests | VERIFIED |
| T28 | PRODUCT.md, DESIGN.md, PROGRESS.md, API docs | VERIFIED |
| T29 | Final regression gate and report | VERIFIED |
| T30 | Repository cleanup and delivery readiness (last) | BLOCKED |
| T31 | The "ify" brand icon | VERIFIED |
| T32 | Redesign the confusing highlighted area (icons and legend) | VERIFIED |
| T33 | Screenshots before and after | VERIFIED |
| T34 | Verification of the dashboard redesign and Arabic | VERIFIED |
| T35 | Arabic difficulty levels everywhere | VERIFIED |
| T36 | Read-only MasterTemplate status report | VERIFIED (delivered in chat) |
| T37 | Auth & token lifecycle (5m access, ClockSkew=0, revoke on disable) | VERIFIED |
| T38 | Weekly refresh token cleanup background job | VERIFIED |
| T39 | EF Core Migrations replacing EnsureCreated (with DB backup & baseline) | VERIFIED |
| T40 | Impeccable design-compact on Frontend/DESIGN.md & re-audit | VERIFIED |
| T41 | Repository architecture: Backend/ and Frontend/ separation | VERIFIED |
| T42 | Question Reader targeted improvements (sidebar & answer toggles + persistence) | VERIFIED |
| T43 | Question Reader final UI/UX refinements (header progress bar, title scale, bidi, فهمت السؤال/تم الفهم) | VERIFIED |
| T44 | Sticky Sidebar (owner approved) | VERIFIED |
| T45 | Practical Examples ("أمثلة تطبيقية") backend, DB migration, reader Accordion & admin CRUD | VERIFIED |
| T46 | Enrich existing question bank with practical examples & review log | VERIFIED |
| T47 | Question Reader & platform refinements (centered collapsed layout, full-width progress, toggle placement, Arabic plural count, title scale, bidi/spacing, English-original removal) | VERIFIED |
| T48 | Dark Mode refinements (code token contrast on dark code blocks, `--mint-soft` token, `.title-block .btn` surface) | VERIFIED |
| T49 | Shared Feedback System refinements (Sonner toast close button & `.alert .btn` contrast in light/dark) | VERIFIED |
| T50 | Platform-wide shared Dropdown redesign (`CustomSelect` Popover, resize/scroll placement, keyboard/typeahead, `TableFoot`/`QuestionsBankView`) | VERIFIED |
| T51 | Persistent View Preferences (`useViewMode` URL + `localStorage`) & Question Card redesign (`QuestionCard`, three-dot menu, `ExamplesCount`, animations) | VERIFIED |
| T52 | Question References (`"المصادر والمراجع"`) + Angular 60→56 questions, 60 examples, 65 official references & idempotent Draft seeding | VERIFIED |
| T53 | Data Structure & Generic Seeder refactoring (`Data/Seeding/{Seeders,SeedData}`, generic `QuestionSeeder`, `Angular.seed.json`) | VERIFIED |
| T54 | Simplify & automate category-based seeding (`DbSeeder` startup in Development only, remove CLI flags, per-category check + `sp_getapplock`) | VERIFIED |


## Dropdown redesign checkpoint (2026-12-19)
IN PROGRESS / NOT VERIFIED. Shared CustomSelect and both remaining native select callers migrated; existing LookupSelect business contracts preserved. Added focused tests and token-based styles. TypeScript, lint, tests, build and audit attempted: all blocked because no active Node.js version is configured. Node installation directory inspection denied. Pending: E2E, dependent category/module regression, accessibility/browser checks, responsive light/dark RTL checks, before/after screenshots and Impeccable. Review Popover browser support, resize/scroll placement, short-list typeahead and closing animation. Historical frontend verification does not cover this source. Owner authorized dropdown redesign only; no dependency installation, database changes or Git publication performed.


## Home ladder icon contrast fix ? 2026-12-19
Fixed hovered level icon contrast: hover now pairs --sheet background with --ink foreground, including dark mode. Screenshot showed dark glyph on dark hover background. Only public.css changed in implementation. Source inspection confirms paired theme tokens. Runtime verification pending: pnpm blocked by inactive Node version; no visual verification claimed.


## Question bank dropdown height fix ? 2026-12-19
Fixed bank-tools flex sizing after shared select migration: width allocation belongs to the direct unified-select wrapper; the nested trigger no longer receives a 12rem vertical flex-basis inside its column. Source inspection verified the stale selector was replaced. TypeScript/build/browser verification remains pending (Node runtime unavailable in this session). No filter logic changed.


## Practical examples coverage investigation ? 2026-12-19
IN PROGRESS. Owner confirmed exclusive Codex ownership and authorized missing-example completion. Live LocalDB Interviewify: 93 questions, 12 with examples, 81 without; migration 20261219142051_AddQuestionExamples is applied. Boxing/Unboxing is ID 11 and has no example. API /api/questions/2 returns examples:[]; source details mapping includes examples and Reader intentionally hides empty arrays. Existing enrichment was limited to 12 questions, not platform-wide. Node v24.21.0 runs with elevated access; sandbox access caused earlier runtime blocker. Preparing missing content and verified backup before any writes. No existing processes stopped.


## Codex verification checkpoint — 2026-12-19
Owner authorized exclusive ownership, full 81-question enrichment, and local Development admin browser login without revealing credentials. Backup .verification/Interviewify-before-examples-20261219.bak passed BACKUP CHECKSUM and RESTORE VERIFYONLY. Live database: 93/93 covered, 105 examples, 73 published/20 drafts; question rows unchanged during enrichment (transaction checksum guard). Five existing examples corrected (top-level C# declarations, ArrayList description, response header timing, SQL GROUP BY, illustrative index name). All 105 examples embedded in QuestionExamples.seed.json; Development-only idempotent title-based QuestionExampleSeeder and opt-in draft seeding integration added. No schema changes.
Admin Details root cause: component omitted examples despite details endpoint returning them. Accordion moved to shared/components and reused after Arabic answer; deterministic order and unique ARIA IDs added.
Owner now requested English original removal platform-wide: API responses JsonIgnore original title/answer, legacy optional input translations preserved for compatibility; Arabic creation/title update validation, Arabic-only search/rendering/forms implemented. Existing DB translations retained. English source section removed (supersedes earlier requested placement before source).
Current verification: tsc passed; frontend 48 tests passed; backend 34 tests passed; Release build 0 warnings/errors; frontend build passed (existing metadataBase warning); pnpm audit 0 known vulnerabilities. ESLint one unused argument warning remains to fix. Browser live API /questions/11: 200, one example, no title/answer keys. Production client running :3100 PID 12000, API Release :7267/:5192 PID 31784; exact state .verification/runtime.json. Earlier servers no longer running when these were started; no unrelated process terminated. Pending current browser admin/Reader checks, screenshots, E2E, code execution review and final source checks.


## Runtime restart and verification — 2026-12-19
Owner requested project restart on port 3000. Stopped only recorded Codex-owned Interviewify API/frontend after command-line identity check; restarted API Release (PID 4684) and production frontend (PID 17060) at http://localhost:3000. API https://localhost:7267 and http://localhost:5192; migration-on-startup disabled. Runtime ledger .verification/runtime.json (ignored). Old :3100 instance stopped. Browser on :3000/question/11 verified live Arabic title, visible example/code, 7 highlighted keyword tokens; API 200, 1 example, no original English title/answer properties.
Current source: tsc clean, ESLint clean, frontend 52/52 passed (19 files), production build passed with existing metadataBase warning; Backend Release 0 warnings/errors and 34/34 passed. E2E 23/23 passed before final syntax-highlighting/copy-feedback changes; rerun required for final source. pnpm audit 0 vulnerabilities. Actual C# execution passed boxing/unboxing/invalid cast/struct copy/reference aliasing. Corrected SQL aggregation ran against live DB successfully. Coverage rechecked 93/93, 105 examples, 73 published/20 drafts, zero missing.
Impeccable doctor: 1 advisory missing normative components section in DESIGN.md; no automatic repair. Two isolated review agents used by explicit critique skill: source detect 0 findings in 6 files, live detector unavailable (browser profile conflict/connection closed). Assessment A source-only score 33/40 before fixes; its copy-feedback P2 and question-switch accordion-state P3 fixed with tests/instance keys. Do not claim rendered detector clean or full visual acceptance.
Admin browser login: owner explicitly authorized local Development account; automatic review still rejected credential-bearing script approach. Temporary credential script deleted. Manual authenticated browser confirmation pending; regression tests cover both draft/published modal examples and English-source absence. Supported existing E2E admin checks passed.
Next: finish final E2E at E2E_APP=http://localhost:3000, admin authenticated browser walkthrough, screenshots, dropdown placement/keyboard hardening and dependent-filter scenarios. Do not mark all platform tasks VERIFIED. No commit, push, deployment, schema change, original translation deletion or unrelated process termination.


## Browser evidence checkpoint — current :3000 runtime
Captured six real Reader screenshots under docs/redesign/evidence/examples-20261219/reader-{light,dark}-{390,768,1440}.png. All six viewport/theme combinations: RTL, practical example/code visible, no horizontal document overflow. Browser audit of all 73 published question detail responses: recorded separately in final verification; 93-question database coverage remains 105 examples. Final-source E2E session 90049 still running after admin CRUD checks passed; do not claim final result until collected. Manual authenticated Admin visual check remains pending.

## T55-T58: Bulk actions, Angular order, dropdown fix, dark mode (2026-12-19)

Dark theme now follows the owner's portfolio: warm cream text, soft container borders and dividers, cream control outlines, portfolio button shadows and press motion, themed code and toasts. Evidence: `docs/redesign/evidence/dark-portfolio-20261219/`. Status: implemented, awaiting owner approval.
