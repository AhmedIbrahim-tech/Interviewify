# Instructions for Antigravity

## Before changing anything
1. Read `HANDOVER.md`, `TASK-TRACKER.md`, `OWNER-DECISIONS.md`, `VERIFICATION-REPORT.md` and `/AGENTS.md` (and `Client/DESIGN.md`, `Client/PRODUCT.md` before UI work).
2. Run `git status` and `git log --oneline -3`. The baseline checkpoint is `84ef932` (work in progress, not a release); never reset, checkout, clean or stash over uncommitted work.
3. Verify inherited claims yourself before relying on them.

## How to work
- Continue from the execution plan in `HANDOVER.md`; complete every approved task without asking again for approval.
- Use `D:\Projects\MasterTemplate` as a read-only reference. Never write to it.
- Use several agents when it helps, with exclusive ownership of files or modules. Only one owner at a time for `package.json`/lockfile, `.csproj`, `appsettings*`, `API/Routing/Router.cs`, `lib/api/router.ts`, shared types, `shared/`, global CSS and `.next` builds.
- Change API contracts on both sides in one step and cover them with tests.
- Do not implement pending decisions (7–14, A–E). If a task is blocked, record why and continue with others.
- Keep .NET 10, React 19.3.1, Next.js 16.5.3 and pnpm.
- Update `docs/handover/TASK-TRACKER.md` and `docs/redesign/TRACKER.md` after each task.
- Mark VERIFIED only with recorded evidence of behaviour (test, request or browser), never from a build or an agent's report alone.
- Never weaken tests or suppress diagnostics. Automated tests never touch the `Interviewify` database. Back up before any data change.
- No commit, push or deployment without the owner's approval. Stop only processes you started.
- Repository cleanup only after everything else is done and the architecture decisions are settled.
- Talk to the owner in Egyptian Arabic with English technical terms, concisely (the owner's global rules in their `CLAUDE.md`).
- Do not say the project is done or ready for delivery until the final gate (T29) passes.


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
