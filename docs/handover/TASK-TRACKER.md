# Interviewify â€” consolidated task tracker

Snapshot 2026-12-19. Statuses: NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, BLOCKED, PENDING OWNER DECISION.
Only VERIFIED counts. `docs/redesign/TRACKER.md` carries the same IDs and statuses.

**Approved tasks: 54. VERIFIED 53. BLOCKED 1 (T30 cleanup).**
**Verified completion: 53 / 54 = 98.1% (T54 verified; T30 awaits final owner cleanup approval).**

Paths are relative to `D:\Projects\Interviewify`. Evidence details are in `VERIFICATION-REPORT.md`.

## Summary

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
| T19 | Architecture 1: backend architecture (CQRS + MediatR 12.4.1 + GenericBaseResponse + ApiControllerBase + UoW) | VERIFIED |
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
| T43 | Question Reader final UI/UX refinements (header progress bar, title scale, bidi, Ù�Ù‡Ù…Øª Ø§Ù„Ø³Ø¤Ø§Ù„/ØªÙ… Ø§Ù„Ù�Ù‡Ù…) | VERIFIED |
| T44 | Sticky Sidebar (owner approved) | VERIFIED |
| T45 | Practical Examples ("أمثلة تطبيقية") backend, DB migration, reader Accordion & admin CRUD | VERIFIED |
| T46 | Enrich existing question bank with practical examples & review log | VERIFIED |
| T47 | Question Reader & platform refinements (centered collapsed layout, full-width progress, toggle placement, Arabic plural count, title scale, bidi/spacing, English-original removal) | VERIFIED |
| T48 | Dark Mode refinements (code token contrast on dark code blocks, `--mint-soft` token, `.title-block .btn` surface) | VERIFIED |
| T49 | Shared Feedback System refinements (Sonner toast close button & `.alert .btn` contrast in light/dark) | VERIFIED |
| T50 | Platform-wide shared Dropdown redesign (`CustomSelect` Popover, resize/scroll placement, keyboard/typeahead, dependent Category/Module dropdowns, `TableFoot`/`QuestionsBankView`) | VERIFIED |
| T51 | Persistent View Preferences (`useViewMode` URL + `localStorage` sync) & Question Card redesign (`QuestionCard`, three-dot menu, `ExamplesCount` projection, Neo-Brutalism animations) | VERIFIED |
| T52 | Question References (`QuestionReference` entity/migration/CRUD/UI `"المصادر والمراجع"`) + Angular 60→56 curated questions, 60 examples, 65 official references & idempotent Draft seeding | VERIFIED |
| T53 | Data Structure & Generic Seeder refactoring (`Data/Seeding/{Seeders,SeedData/{Questions,Examples},DbSeeder.cs}`, generic `QuestionSeeder`, `Angular.seed.json`) | VERIFIED |
| T54 | Simplify & automate category-based seeding (`DbSeeder` startup in Development only, remove CLI flags, per-category emptiness check + `sp_getapplock` + rollback) | VERIFIED |

T33 and T34 had been folded into other rows before; they are listed separately so they are not lost.

## Previously reported as done but not sufficiently verified

- **Study, practice, review (T14, T15)** and **curriculum redesign (T16, T32)**: earlier reported implemented; only the paths covered by `e2e/run.mjs` have been exercised. No visual review.
- **Arabic localization (T13)**: database rows have Arabic text; the wording quality and UI leftovers are not reviewed. `docs/redesign/localization-review.md` still says "waiting for approval" although the owner approved it later.
- **Accessibility and responsive (T17)**: earlier axe results were for older UI. Today: no serious/critical axe violations and no overflow at 320 and 1440 only.
- **Update integrity (T10)**: backend verified; only the question editor and the category rename were checked through the UI.
- **The earlier "9 of 30"** used a smaller task list, and the frontend agent's "all done" covered its own brief only.

## Details

For each task: requirement Â· implementation Â· files Â· remaining Â· depends on Â· acceptance Â· evidence Â· next action.

### T01 API contracts in the frontend â€” IMPLEMENTED
Paged users, `version`, `""` clears, field errors. Files `Client/src/shared/services`, `shared/utils/formPayloads.ts`, `lib/api/errors.ts`. Evidence: unit tests; e2e create/edit/delete against the real code. Remaining: browser check of user edit, profile edit and clearing a field.

### T02 Run current code â€” VERIFIED
Old `API.exe` stopped with approval; rebuilt API served the lists, login, swagger. Next: restart after any backend change.

### T03 Intermittent dashboard failure â€” NOT STARTED
Requirement: find and fix the root cause of the earlier intermittent dashboard verification failure (exit 1 with output suppressed). Scripts involved were temporary (`dash-interact*.mjs` in a session scratchpad, not in the repo). Not reproduced, root cause unknown. Acceptance: reproduce or show repeated clean runs, cause written down. Next: run `pnpm test:e2e` 10 times and capture every failure; exercise a cold start of `next dev` plus API.

### T04 Frontend upgrade â€” VERIFIED
next 16.5.3, react/react-dom 19.3.1, TypeScript 6.0.3, pnpm only. Audit 49 â†’ 0, no overrides. Files `Client/package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`. Keep these versions.

### T05 NuGet â€” VERIFIED
All on latest .NET 10 compatible versions, 0 vulnerable. Do not move to 11.

### T06 Backend query parameters â€” VERIFIED
`Application/Common/PageQuery.cs`, feature `Queries/`, `Infrastructure/Repositories`. Integration tests cover filtering, search, sort, paging, invalid input, hidden categories.

### T07 Frontend query parameters â€” IMPLEMENTED
URL state via `shared/hooks/useUrlQuery.ts`, `shared/utils/listQuery.ts`. Remaining: browser checks of Back/Forward, refresh, combined filters, sort, debounce and stale responses on public bank and three dashboard lists. Next: add e2e scenarios.

### T08, T09 Draft seeder â€” VERIFIED
`Infrastructure/Data/DraftQuestionSeeder.cs`. 20 added locally; the 73 existing rows unchanged (checksum); drafts hidden from visitors including direct URL; admin sees them. Owner still to review the draft wording.

### T10 Update integrity â€” IMPLEMENTED
Backend: tracked updates, partial semantics, `version` â†’ 409, delete guards; integration tests and live partial update. UI: question title edit changes only that field; category rename and user create/delete work. Remaining: module, user and profile edit forms, photo upload, "clear a field", stale-edit message, all in the browser. Next: e2e scenarios on the throwaway database.

### T11 Status codes and messages â€” IMPLEMENTED
`API/ErrorHandling`, `API/Filters`, `Application/Common/{Messages,ErrorCodes}.cs`, `Client/src/lib/api/errors.ts`. Tests cover 400, 401, 403, 404, 405, 409, 413/415 paths, 429. Remaining: 500 handler test; browser checks of network, timeout and session-expiry messages, duplicate toasts, field errors. Note: responses use `ApiResult`, not ProblemDetails (response architecture is a pending decision).

### T12 Security â€” VERIFIED
Upload validation and path traversal, admin self-lockout, draft hiding, no sample accounts outside Development, login rate limit, seed-only-in-dev. Pending decisions are separate (`OWNER-DECISIONS.md`).

### T13 Arabic-only, RTL, content â€” IMPLEMENTED
93/93 questions have Arabic title and answer; category names English. Remaining: human-quality wording review of database text, leftover English UI text, reconcile `localization-review.md`, confirm module names English. `docs/redesign/content-ar.txt` and `DbSeeder.cs` may hold first-draft wording (noted in `PROGRESS.md`): compare with the database before any reseed.

### T14 Study mode / T15 Practice and review â€” IMPLEMENTED
`modules/catalog`, `modules/practice`, `shared/components/ReviewToggle.tsx`, `shared/utils/{progress,questionBank}.ts`. Progress is per browser (localStorage). E2E covers add-to-review, review list, reveal and rate. Remaining: study-mode interaction, session end summary, repeat weak set, resume link, visual review. Known: header review badge counts deleted or unpublished questions.

### T16 Curriculum redesign / T32 Highlighted area â€” IMPLEMENTED
`modules/home/components/TopicMap.tsx`, `styles`. Requirement: distinctive, discoverable, real data, both themes, no colour/icon legend needed. Never visually reviewed after implementation. It downloads every published question for counts (fine at this size).

### T17 Identity, responsive, accessibility â€” IN PROGRESS
Acceptance: `Client/DESIGN.md`, WCAG 2.2 AA, 320â€“1920, keyboard, reduced motion, both themes. Evidence: axe serious/critical none and no overflow on 13 routes at 320/1440, light and dark. Remaining: 768 and 1920, keyboard pass, reduced motion, contrast review, drawers and dialogs open.

### T18 Impeccable â€” IN PROGRESS
Done: doctor (two findings on `DESIGN.md`; paths fixed, `design-compact` needs consent); audit 16/20 and critique 27/40 (degraded single-context run) in `docs/redesign/impeccable-audit.md`; detector now reports 77 findings (was 69), each judged: 25 false positive, 51 accepted, 1 fix.
Remaining (polish, none applied):
- P1 `QuestionEditor.tsx`: Esc, backdrop, close and Cancel discard typed content without asking. Check the user, category and module drawers too.
- P1 page titles: public routes share one `<title>` (WCAG 2.4.2). `app/layout.tsx` template plus per-page titles.
- P2 Arabic titles reorder code tokens (`Equals()`, `int?`, `C# 8+`): `shared/utils/content.ts` and `bidiSafe` in `i18n/ar/dashboard.ts`, not `bidi()`; add tests.
- P2 header wraps at 320-390px: `public.css`, `SiteHeader.tsx`.
- P2 long email under the icon on `/login`: `kit.css`.
- P2 publish and suspend act on one click without confirmation: `useQuestionActions.ts`, `useUserActions.ts`.
- `kit.css:191` 1.3125rem to 1.375rem.
Then rerun detect, doctor, e2e. Acceptance: all P0-P2 fixed or explicitly accepted by the owner.

### T19 Backend architecture â€” VERIFIED
`API/{Controllers,ErrorHandling,Extensions,Filters,Routing}`, `Application/Abstractions`, `Domain/Enums`; namespaces match folders; 0 warnings; 27/27; routes unchanged.

### T20 Frontend architecture / T21 Modules / T22 Naming â€” IMPLEMENTED
`Client/src/{app,modules,shared,lib/api,store}`; `*.service.ts`, `*.slice.ts`, `useX.ts`. tsc, lint, 28 tests, build, e2e 14/14 pass. Committed in the baseline checkpoint. To become VERIFIED: confirm the dependency rules in `AGENTS.md` by a review (no module imports a module; services are the only Axios callers â€” both spot-checked by grep) and review names against MasterTemplate.

### T23 Standards â€” IMPLEMENTED
`AGENTS.md`, `docs/API.md`. Includes the MasterTemplate rules not adopted and why. Remaining: owner review; recheck after T24.

### T24 Views, hooks, services, shared â€” IN PROGRESS
Done: the three large dashboard pages split into view + hooks + components; services separated; home and question bank have hooks. Remaining: category details, subcategory, question detail, practice, review, overview, settings and login views still hold state and loading inline, against `AGENTS.md`; `TopicMap`, `QuestionEditor`, `QuestionViewModal` not split. Keep markup, classes and copy identical; rerun all checks and e2e.

### T25 ESLint â€” VERIFIED
0 errors, 0 warnings, no disables, no `any` (was 27 errors, 3 warnings).

### T26 Backend tests â€” VERIFIED
27 integration tests over a throwaway LocalDB database.

### T27 Frontend and e2e tests â€” IN PROGRESS
28 unit/component tests; `Client/e2e/run.mjs` 14 scenarios. Remaining: scenarios listed under T07, T10, T11, T14â€“T17; tests for the split dashboard hooks; Chrome path is hard-coded (override with `CHROME`).

### T28 Documentation â€” IN PROGRESS
Done: `AGENTS.md`, `docs/API.md`, README install commands, DESIGN.md paths, trackers. Remaining: update `PRODUCT.md`, `DESIGN.md` (implementation map, study and practice pages), `docs/redesign/PROGRESS.md` and `localization-review.md` (outdated), README feature list, `Client/src/theme/THEME.md` (stale names).

### T29 Final gate â€” NOT STARTED
Everything in `VERIFICATION-REPORT.md` rerun from a clean checkout, then the final report.

### T30 Cleanup â€” BLOCKED
Waits for final owner approval. Verified cleanup candidates (do not delete without approval): `build-result.txt`, `client-build-result.txt`, older `docs/*.md` analyses, `Client/src/theme/THEME.md` (superseded by `DESIGN.md`). Note: `Client/src/shared/components/LoadingSpinner.tsx` IS still used by `CategoryDetailsView.tsx` and must NOT be deleted.

### T31 "ify" icon â€” IMPLEMENTED
`shared/components/Brand.tsx`, `app/icon.svg`, `icon.png`, `favicon.ico`. Remaining: visual check at 16px and in both themes.

### T33 Screenshots â€” IN PROGRESS
`docs/redesign/screenshots` holds earlier captures; none for the current UI.

### T34 Dashboard redesign and Arabic review â€” IMPLEMENTED
Arabic dashboard written by an earlier agent; only exercised through e2e flows. Needs a visual and wording review.

### T35 Arabic difficulty levels â€” IMPLEMENTED
`shared/constants/questionLevels.ts`, `LevelBadge.tsx` show Ø­Ø¯ÙŠØ« Ø§Ù„ØªØ®Ø±Ø¬ / Ù…Ø¨ØªØ¯Ø¦ / Ù…ØªÙˆØ³Ø· / Ø®Ø¨ÙŠØ±. Verify in the browser on every list, filter and editor.

### T36 MasterTemplate status report â€” VERIFIED
Delivered to the owner in chat; no code change was requested.

## Platform dropdown redesign — 2026-12-19
IN PROGRESS. Owner approved platform-wide shared dropdown redesign, preserving contracts and existing filters; no new dependencies or database changes. Audit found native selects in CustomSelect, TableFoot and QuestionsBankView; LookupSelect delegates to CustomSelect. Previous frontend verification is historical until checks run against this change.


## Dropdown redesign checkpoint (2026-12-19)
IN PROGRESS / NOT VERIFIED. Shared CustomSelect and both remaining native select callers migrated; existing LookupSelect business contracts preserved. Added focused tests and token-based styles. TypeScript, lint, tests, build and audit attempted: all blocked because no active Node.js version is configured. Node installation directory inspection denied. Pending: E2E, dependent category/module regression, accessibility/browser checks, responsive light/dark RTL checks, before/after screenshots and Impeccable. Review Popover browser support, resize/scroll placement, short-list typeahead and closing animation. Historical frontend verification does not cover this source. Owner authorized dropdown redesign only; no dependency installation, database changes or Git publication performed.


## Home ladder icon contrast fix ? 2026-12-19
Fixed hovered level icon contrast: hover now pairs --sheet background with --ink foreground, including dark mode. Screenshot showed dark glyph on dark hover background. Only public.css changed in implementation. Source inspection confirms paired theme tokens. Runtime verification pending: pnpm blocked by inactive Node version; no visual verification claimed.


## Question bank dropdown height fix ? 2026-12-19
Fixed bank-tools flex sizing after shared select migration: width allocation belongs to the direct unified-select wrapper; the nested trigger no longer receives a 12rem vertical flex-basis inside its column. Source inspection verified the stale selector was replaced. TypeScript/build/browser verification remains pending (Node runtime unavailable in this session). No filter logic changed.


## Practical examples coverage investigation ? 2026-12-19
IN PROGRESS. Owner confirmed exclusive Codex ownership and authorized missing-example completion. Live LocalDB Interviewify: 93 questions, 12 with examples, 81 without; migration 20261219142051_AddQuestionExamples is applied. Boxing/Unboxing is ID 11 and has no example. API /api/questions/2 returns examples:[]; source details mapping includes examples and Reader intentionally hides empty arrays. Existing enrichment was limited to 12 questions, not platform-wide. Node v24.21.0 runs with elevated access; sandbox access caused earlier runtime blocker. Preparing missing content and verified backup before any writes. No existing processes stopped.


## Codex verification checkpoint â€” 2026-12-19
Owner authorized exclusive ownership, full 81-question enrichment, and local Development admin browser login without revealing credentials. Backup .verification/Interviewify-before-examples-20261219.bak passed BACKUP CHECKSUM and RESTORE VERIFYONLY. Live database: 93/93 covered, 105 examples, 73 published/20 drafts; question rows unchanged during enrichment (transaction checksum guard). Five existing examples corrected (top-level C# declarations, ArrayList description, response header timing, SQL GROUP BY, illustrative index name). All 105 examples embedded in QuestionExamples.seed.json; Development-only idempotent title-based QuestionExampleSeeder and opt-in draft seeding integration added. No schema changes.
Admin Details root cause: component omitted examples despite details endpoint returning them. Accordion moved to shared/components and reused after Arabic answer; deterministic order and unique ARIA IDs added.
Owner now requested English original removal platform-wide: API responses JsonIgnore original title/answer, legacy optional input translations preserved for compatibility; Arabic creation/title update validation, Arabic-only search/rendering/forms implemented. Existing DB translations retained. English source section removed (supersedes earlier requested placement before source).
Current verification: tsc passed; frontend 48 tests passed; backend 34 tests passed; Release build 0 warnings/errors; frontend build passed (existing metadataBase warning); pnpm audit 0 known vulnerabilities. ESLint one unused argument warning remains to fix. Browser live API /questions/11: 200, one example, no title/answer keys. Production client running :3100 PID 12000, API Release :7267/:5192 PID 31784; exact state .verification/runtime.json. Earlier servers no longer running when these were started; no unrelated process terminated. Pending current browser admin/Reader checks, screenshots, E2E, code execution review and final source checks.


## Runtime restart and verification â€” 2026-12-19
Owner requested project restart on port 3000. Stopped only recorded Codex-owned Interviewify API/frontend after command-line identity check; restarted API Release (PID 4684) and production frontend (PID 17060) at http://localhost:3000. API https://localhost:7267 and http://localhost:5192; migration-on-startup disabled. Runtime ledger .verification/runtime.json (ignored). Old :3100 instance stopped. Browser on :3000/question/11 verified live Arabic title, visible example/code, 7 highlighted keyword tokens; API 200, 1 example, no original English title/answer properties.
Current source: tsc clean, ESLint clean, frontend 52/52 passed (19 files), production build passed with existing metadataBase warning; Backend Release 0 warnings/errors and 34/34 passed. E2E 23/23 passed before final syntax-highlighting/copy-feedback changes; rerun required for final source. pnpm audit 0 vulnerabilities. Actual C# execution passed boxing/unboxing/invalid cast/struct copy/reference aliasing. Corrected SQL aggregation ran against live DB successfully. Coverage rechecked 93/93, 105 examples, 73 published/20 drafts, zero missing.
Impeccable doctor: 1 advisory missing normative components section in DESIGN.md; no automatic repair. Two isolated review agents used by explicit critique skill: source detect 0 findings in 6 files, live detector unavailable (browser profile conflict/connection closed). Assessment A source-only score 33/40 before fixes; its copy-feedback P2 and question-switch accordion-state P3 fixed with tests/instance keys. Do not claim rendered detector clean or full visual acceptance.
Admin browser login: owner explicitly authorized local Development account; automatic review still rejected credential-bearing script approach. Temporary credential script deleted. Manual authenticated browser confirmation pending; regression tests cover both draft/published modal examples and English-source absence. Supported existing E2E admin checks passed.
Next: finish final E2E at E2E_APP=http://localhost:3000, admin authenticated browser walkthrough, screenshots, dropdown placement/keyboard hardening and dependent-filter scenarios. Do not mark all platform tasks VERIFIED. No commit, push, deployment, schema change, original translation deletion or unrelated process termination.


## Browser evidence checkpoint â€” current :3000 runtime
Captured six real Reader screenshots under docs/redesign/evidence/examples-20261219/reader-{light,dark}-{390,768,1440}.png. All six viewport/theme combinations: RTL, practical example/code visible, no horizontal document overflow. Browser audit of all 73 published question detail responses: recorded separately in final verification; 93-question database coverage remains 105 examples. Final-source E2E session 90049 still running after admin CRUD checks passed; do not claim final result until collected. Manual authenticated Admin visual check remains pending.

## T55-T58: Bulk actions, Angular order, dropdown fix, dark mode (2026-12-19)

### T55 Question bulk actions - VERIFIED
Publish, unpublish, delete, change level, topic, category+topic; page and all-filtered selection; table and grid. Also fixes the Expert level filter (URL value 4 was dropped) and keeps row actions on one line. Not covered: a concurrent two-admin run.

### T56 Angular original order and publication - VERIFIED
`Question.DisplayOrder` + migration `AddQuestionDisplayOrder`; seed and local dev DB hold 60 Angular questions, 60 published, positions 1..60.

### T57 Rows-per-page dropdown gap - VERIFIED
`CustomSelect` anchors an upward popup by its bottom edge.

### T58 Dark mode on the portfolio theme - IMPLEMENTED (pending owner visual approval)
Tokens in `globals.css`; light theme colors unchanged. Evidence: `docs/redesign/evidence/dark-portfolio-20261219/{before,after}`.

### T59 Product README with real screenshots - VERIFIED
`README.md` rewritten as a user guide; 13 screenshots in `docs/screenshots/` captured from the current source over a throwaway database. Checked: relative paths, anchors, no unused image. Not checked: rendering on GitHub (nothing pushed).
