# Interviewify — Resume Instructions (Tool-Independent)

Last updated: 2026-12-19

This file is the live cross-tool resume state for both Claude Code and Antigravity.

## Git & Working Tree
- **Branch:** `work/redesign` (main: `master`)
- **Latest checkpoint commit:** `84ef932` (`chore: baseline checkpoint before handover`)
- **Completed uncommitted work on top of `84ef932`:**
  - **Full MasterTemplate Backend Alignment:**
    - `Domain/Common/{GenericBaseResponse.cs,ValidationError.cs}`, `Domain/Repositories/IGenericRepository.cs`
    - `Application/DependencyInjection.cs` (`MediatR` 12.4.1 Apache-2.0 + `ValidationBehavior<,>` + `ResponseHandler`), `Application/Common/Behaviors/ValidationBehavior.cs`, `Application/Common/ResponseHandler.cs`
    - All 7 backend feature modules (`Account`, `Auth`, `Categories`, `Lookups`, `Questions`, `SubCategories`, `Users`) converted to CQRS Commands, Queries, Handlers, and CommandValidators; obsolete `Services/` and `Filters/` removed.
    - `API/Controllers/Base/ApiControllerBase.cs` + all 8 controllers delegating via `_mediator.Send(...)`.
    - `Infrastructure/Data/UnitOfWork.cs` (transaction lifecycle + post-commit actions), `Infrastructure/Repositories/GenericRepository.cs`.
    - `GlobalUsings.cs` in `Domain`, `Application`, `Infrastructure`, `API`.
    - `QuestionService`/`GetQuestionByIdQueryHandler` now returns 404 for published questions in inactive categories to non-admins.
  - **Sticky Sidebar & Practical Examples (T44–T46 — IN PROGRESS):**
    - Implementing owner-approved Sticky Sidebar (T44), persistent `QuestionExample` entity/migration/CQRS + Reader `"أمثلة تطبيقية"` Accordion + Admin CRUD/preview (T45), and practical example enrichment across existing questions (T46).
  - **Question Reader Final UI/UX Refinements (T43 — VERIFIED):**
    - Added visible horizontal progress bar above the question (`QuestionDetailView.tsx` + `useQuestionReader.ts` `studiedPct` + `public.css` `.doc-header__progress`) synchronized with sidebar progress.
    - Adjusted `.reader__title` scale (`clamp(1.5rem, 3vw, 2.125rem)`) and RTL line-height (`1.5`), styled `.index-list__state--done` (`--mint-deep`) independently of active highlighting, improved mixed Arabic/English punctuation isolation in `content.ts`, and updated completion button labels/icons to `فهمت السؤال` (`Circle`) / `تم الفهم` (`CircleCheck`).
    - Verified with `tsc`, `eslint`, `vitest` (`15` files / `40` passed), `next build`, `test:e2e` (`23` passed, `0` failed), and `impeccable detect`.
  - **Question Reader Targeted Improvements (T42 — VERIFIED):**
    - Added `Frontend/src/shared/utils/readerPreferences.ts` (`useSyncExternalStore` over `interviewify.reader.answerVisible.v1` and `interviewify.reader.sidebarCollapsed.v1`) for SSR-safe, zero-flash, independent persistence.
    - Updated `useQuestionReader.ts`, `QuestionDetailView.tsx`, `i18n/ar/public.ts`, and `app/styles/public.css`: improved sidebar collapse/expand button (`إخفاء القائمة` / `إظهار القائمة`), and added `إظهار الإجابة` / `إخفاء الإجابة` (`Eye` / `EyeOff`) hidden by default with compact collapsed spacing.
    - Added tests in `QuestionDetailView.test.tsx` (`15` files / `40` passed) and re-verified `tsc`, `eslint`, `next build`, and `test:e2e` (`23` passed, `0` failed across 320–1920px light & dark).
  - **Repository Architecture Separation (T41 — VERIFIED):**
    - Moved `API/`, `Application/`, `Domain/`, `Infrastructure/`, `Tests/`, `Interviewify.slnx`, and `Dockerfile` into `Backend/`.
    - Relocated `Client/` to `Frontend/`.
    - Updated path references in `Frontend/e2e/run.mjs`, `AGENTS.md`, `README.md`, `docs/DATABASE-MIGRATIONS.md`, `docs/API.md`, and handover docs.
    - Pre-migration backup & SHA256 manifest saved at `D:\Projects\Interviewify-backups\pre-split-20261219` and `D:\Projects\Interviewify-backups\pre-split-manifest.csv`; verified `554/554` files (`544` exact matches, `10` intentional path/doc edits, `0` missing).
    - Fresh verification passed from `Backend/` & `Frontend/`: `dotnet build` (0 warnings), `dotnet test` (30 passed), NuGet audit (0 vulnerable), `tsc` (clean), `eslint` (0 errors), `vitest` (38 passed), `pnpm audit` (0 vulnerable), `next build`, `test:e2e` (23 passed), DB row counts preserved (`6/20/93/2/4`).
  - **Frontend Alignment & Audit Fixes:**
    - `Frontend/src/shared/types/api.ts`, `Frontend/src/lib/api/errors.ts`, `Frontend/src/test/fixtures.ts`, `Frontend/src/lib/api/errors.test.ts` updated to `GenericBaseResponse<T>` (`succeeded`, `validationErrors`).
    - P1-1: Unsaved-changes guard on `QuestionEditor.tsx`, `CategoryFormDrawer.tsx`, `ModuleFormDrawer.tsx`, `UserFormDrawer.tsx` + `Dialog.tsx` Escape/`CloseWatcher` fix.
    - P1-2: `title.template` in `app/layout.tsx` + per-page metadata & dynamic `document.title` on all public & dashboard routes.
    - P2-1..P2-4 & P3 fixes: `bidiSafe` & `questionTitle` code-token isolation, 320px header fit (`public.css`), login email padding (`kit.css`), publish/suspend `ConfirmModal` (`useQuestionActions.ts`, `useUserActions.ts`), `AnswerContent.tsx` code-block bidi skip, `PracticeView.tsx` `<header>`, `not-found.tsx` `<main>`, `globals.css` reduced-motion spinner, `progress.ts`/`ReviewView.tsx` stale rating pruning.
    - T24: Extracted hooks for all remaining views (`useCategoryDetails`, `useSubCategoryQuestions`, `useQuestionReader`, `usePracticeSession`, `useReviewList`, `useOverview`, `useSettingsForm`, `useLogin`).
  - **Docs:** Updated `AGENTS.md`, `OWNER-DECISIONS.md`, `PRODUCT.md`, `DESIGN.md`, `THEME.md`, `localization-review.md`, `VERIFICATION-REPORT.md`.

## Startup Commands & Ports
- **Backend API:** `$env:ConnectionStrings__DefaultConnection="Server=(localdb)\mssqllocaldb;Database=Interviewify;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"; dotnet run --project Backend/API --launch-profile https` → `https://localhost:7267` / `http://localhost:5192`
- **Frontend (Dev):** `pnpm --dir Frontend dev` → `http://localhost:3000`
- **Frontend (Prod / E2E):** `pnpm --dir Frontend build; pnpm --dir Frontend start -p 3100` → `http://localhost:3100`, then `pnpm --dir Frontend test:e2e`

## Remaining
- **T30 (Repository cleanup):** Blocked until owner explicitly approves deleting candidate legacy files/docs.
- **Git:** No commit, push, or deployment has been made (awaiting owner approval).


## Platform dropdown redesign ? 2026-12-19 checkpoint
Status: IN PROGRESS / NOT VERIFIED. Owner requested shared Ink & Cream dropdowns throughout the platform without unrelated redesign or new dependencies.
Changes: CustomSelect uses native top-layer popover, Lucide chevrons/check, mint selection, keyboard arrows/Home/End/Escape, optional automatic search for >10 options, disabled options and error semantics. TableFoot and QuestionsBankView now delegate to it; LookupSelect and existing dashboard callers retain their contracts. CSS uses existing light/dark tokens and RTL alignment. Added focused unit tests (not executed).
Audit: source native select usages were CustomSelect, TableFoot, QuestionsBankView. Existing shared callers cover dashboard users, categories, modules, questions, example forms and filters. No backend/API/database edits.
Verification attempted: TypeScript, ESLint, unit tests, build, audit all blocked by `No active Node.js version is configured`. Installed Node directory inspection was denied. Earlier frontend results do not verify these changes.
Outstanding: execute tests/build once Node is available; E2E and dependent category/module regression; browser accessibility, mobile/light/dark/RTL checks; before/after screenshots; Impeccable review. Native Popover compatibility, viewport resize/scroll repositioning, typeahead for short lists and closing animation require further review. Do not mark VERIFIED or claim completion. No dependencies installed, database changes, commit or deployment.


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


## Final Readiness State (2026-12-19)
- **Status:** **49 / 50 tasks VERIFIED (98.0%)**. Only `T30` (Repository Cleanup) awaits explicit owner approval.
- **Runtime:** Production frontend running on `http://localhost:3000` (`task-215`), Release API running on `https://localhost:7267` (PID `4684`).
- **Evidence:** `docs/redesign/evidence/final-20261219/` (8 screenshots), `VERIFICATION-REPORT.md`.

## Update (T54 — 2026-12-19)
- **Verified:** **53 / 54 tasks VERIFIED (98.1%)**. Only `T30` (Repository Cleanup & Delivery Readiness) awaits explicit owner approval.
- **Seeding:** Automatic on startup in `Development` via `DbSeeder` + `QuestionSeeder` (no CLI flags).

## T55-T58: Bulk actions, Angular order, dropdown fix, dark mode (2026-12-19)

T55-T57 verified, T58 awaits owner visual approval; all uncommitted on `work/redesign`. Details in `TASK-TRACKER.md` and `VERIFICATION-REPORT.md`. Next: owner restarts the app, reviews dark mode, then decides on commit. T29/T30 (final gate, cleanup) remain.

T59 (README and `docs/screenshots/`) is done and uncommitted; awaiting owner review.
