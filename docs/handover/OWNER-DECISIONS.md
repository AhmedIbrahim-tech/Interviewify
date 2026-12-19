# Owner decisions

## Approved

### Technology
- Backend on .NET 10 LTS; no .NET 11. All NuGet packages compatible with .NET 10.
- React 19.3.1, React DOM 19.3.1, Next.js 16.5.3, pnpm.
- Configuration in `appsettings.json` and `appsettings.<Environment>.json`, typed options where suitable. No mandatory environment variables, Secret Manager or Key Vault. Security implication documented in `AGENTS.md`: the tracked JWT key lets anyone with repository access forge tokens.
- No MediatR 14 until licensing is evaluated; no unnecessary paid dependencies; no ASP.NET Core Identity, MUI or multilingual support.

### Six architecture decisions (reference: `D:\Projects\MasterTemplate`, read-only)

| # | Decision | Requirement | Acceptance |
|---|---|---|---|
| 1 | Backend architecture | Layers `API`, `Application`, `Domain`, `Infrastructure`; `Application/Abstractions`; API folders for errors, filters, extensions, routing; keep services | Builds with 0 warnings, tests pass, routes and JSON unchanged |
| 2 | Frontend architecture | `app` (routes only), `modules`, `shared`, `lib/api/{api,errors,router}`, `store` | tsc, lint, tests, build, e2e pass; URLs unchanged |
| 3 | Module and feature organization | Backend `Features/<F>/{Services,DTOs/Requests,DTOs/Responses,Queries,Validators,Mapping}`; frontend `modules/<f>/{views,components,hooks,services,types}` | No module imports another module |
| 4 | Naming conventions | `<Verb><Entity>Request`, `<Entity>Response`, `<Entity>Query`, `I<Name>Service`; `x.service.ts`, `x.slice.ts`, `useX.ts`, `XView.tsx` | Consistent across the repo |
| 5 | Coding standards and patterns | `AGENTS.md`, adopting applicable MasterTemplate rules and recording exclusions with reasons | Document matches the code |
| 6 | Views, hooks, services, utils, shared | Views compose; hooks own state and loading; services alone call Axios; reusable code in `shared` | Every view complies (not yet: T24) |

### Product and UI
- Arabic-only, RTL. Question titles and explanations in natural Arabic with English technical terms. Category and module names in English. Difficulty levels in Arabic. Code examples untouched.
- Visual identity: **Ink & Cream neo-brutalism**, full specification in `Frontend/DESIGN.md`. Cream `#FFF8F0`, band `#F6EEE4`, sheet `#FFFFFF`, ink `#1A1523`, mint `#2EE6A6`, sun `#FFE566`, lime `#D6E673`, coral `#FF6B88`, mint-deep `#0A6B49`, coral-deep `#A81F42`; dark values in the DESIGN.md table. 2px outlines, hard shadows without blur, Bricolage Grotesque, Nunito, Cairo.
- Keep the Interviewify wordmark exactly. Brand icon: bold slightly italic lowercase "ify", ink on mint, rounded square, hard shadow, SVG, used in navbar, favicon and app icons.
- Light and dark, WCAG 2.2 AA, 320–1920px, reduced motion. Use Impeccable for design work, including audit, critique, polish and all 69 earlier findings.
- Product experience phase 1: study mode, practice mode, review. Curriculum section freely redesigned with real data.
- Context-aware localization approved; database changes need backup and approval.

### Data and repository
- Draft sample questions: development only, idempotent, never published automatically. Existing content preserved.
- Preserve owner changes. Never modify MasterTemplate. No push or deployment without explicit approval. One local checkpoint before refactoring was approved (`c812905`); a second local checkpoint `74761f5` was made under the same approval. The owner then approved the handover baseline checkpoint `84ef932` (local only, not a release). Ask before further commits.
- Cleanup and delivery readiness is last.
- No destructive database operations; no global machine changes; do not weaken tests or validation.

### Architectural alignment update (2026-12-19)
- **Full MasterTemplate Architectural Alignment Approved:** Supersedes earlier deferrals on topics 8–11 and 13. Adopt MasterTemplate's Clean Architecture, CQRS + MediatR (`12.4.1`, Apache-2.0 to avoid paid MediatR 14 licensing), `ValidationBehavior`, `ApiControllerBase`, `GenericBaseResponse<T>`, `IUnitOfWork` (with transaction lifecycle & post-commit actions), `IEntityTypeConfiguration<T>`, `GlobalUsings.cs`, and frontend module/hook/service/slice alignment.
- **Preserved:** .NET 10 LTS, React 19.3.1, Next.js 16.5.3, pnpm, `appsettings*.json`, JWT + BCrypt auth (no ASP.NET Core Identity migration), Ink & Cream UI (no MUI/Modernize), Arabic-only RTL, and existing database schema/data.

### Operational & Design Documentation Decisions (2026-12-19)
- **CORS (Topic A):** Retain `AllowAnyOrigin()` without credentialed CORS. Do not introduce an origin allow-list.
- **Auth & Token Lifecycle (Topic B):** `ExpiryMinutes: 5` (Access Token 5 min), `RefreshTokenExpiryDays: 7`, `ClockSkew = TimeSpan.Zero`, refresh token rotation enabled. Revoke all active refresh tokens when an admin disables a user (`ToggleUserStatus`). Do not add per-request DB status checks (accepting up to 5 min access token window).
- **Weekly Refresh Token Cleanup Job (New — T38):** Configurable `BackgroundService` running every 7 days (`RefreshTokenCleanupOptions` in `appsettings.json`), batched deletes of expired and retention-satisfied revoked tokens, preserving active & recent revoked tokens for reuse detection, `SemaphoreSlim` overlap guard, `CancellationToken`, safe error handling & structured logging without token values, plus automated tests.
- **EF Core Migrations (Topic C — T39):** Replace `EnsureCreated()` with `MigrateAsync()`. Back up existing `Interviewify` DB & verify recoverability first, generate initial migration matching current schema, safely baseline `__EFMigrationsHistory` on existing DB without dropping/recreating data, verify on both empty DB and existing DB, and document migration/rollback procedures.
- **Impeccable Design Compact (Topic D — T40):** Run `impeccable design-compact --write` on `Frontend/DESIGN.md`, preserving all approved rules, Ink & Cream, and Arabic RTL, then rerun Doctor/Audit/Critique.
- **English module names & Arabic levels (Topic E):** Closed in `localization-review.md`.
- **Repository Architecture — Backend & Frontend Separation (T41):** Separate the repository root into `Backend/` (`API`, `Application`, `Domain`, `Infrastructure`, `Tests`, `Interviewify.slnx`, `Dockerfile`) and `Frontend/` (relocated from `Client/`), keeping shared root files (`AGENTS.md`, `.gitignore`, `.gitattributes`, `global.json`, `README.md`, `docs/`) at the root, preserving all files, DB data, migrations, and Git history.
- **Question Reader Targeted Improvements (T42):** Preserve the approved Question Reader layout/identity; improve the sidebar collapse/expand toggle visual appearance, Lucide icons, Arabic labels (`إخفاء القائمة` / `إظهار القائمة`), and persistent preference; add an `إظهار الإجابة` / `إخفاء الإجابة` toggle (`Eye` / `EyeOff`) that hides the entire answer by default for first-time visitors without empty space, persists in `localStorage` independently of sidebar preference and study/review progress, and avoids hydration mismatch or content flash.
- **Question Reader Final UI/UX Refinements (T43):** Add visible horizontal module progress bar above the question synchronized with sidebar progress, slightly reduce question title size (`clamp(1.5rem, 3vw, 2.125rem)`) with improved RTL line-height/wrapping, style completed sidebar indicators (`CircleCheck` in `--mint-deep`) independently of active item highlighting, isolate mixed Arabic/English punctuation (`؟`, `،`, `؛`), and update completion button labels/icons to `"فهمت السؤال"` (`Circle`) / `"تم الفهم"` (`CircleCheck`).
- **Sticky Sidebar (T44 — Owner Approved):** Make the desktop question navigation sidebar sticky while scrolling through long answers, keeping its position, dimensions, independent scroll, and collapse/expand preference without overlapping header/footer.
- **Practical Examples ("أمثلة تطبيقية") (T45 & T46):** Add persistent `QuestionExample` entity/table (multiple examples per question, types: `PracticalExample`, `CodeExample`, `RealWorldScenario`, `CommonMistakes`, optional code snippet & language, display order) with EF Core migration preserving existing data, CQRS/MediatR CRUD & ordering, partial-update safety, draft authorization, Admin Dashboard management + preview, Question Reader Accordion section (`"أمثلة تطبيقية"` after answer & before `"فهمت السؤال"`, hidden when answer is hidden or no examples), and enrich existing question bank with accurate Arabic/English practical examples.
- **Question Reader & Platform Refinements (T47 — Owner Approved 2026-12-19):**
  - Center main content horizontally when the sidebar is collapsed, remove unused sidebar space, maintain comfortable max reading width, and ensure smooth layout transitions.
  - Extend the main progress bar across the full question content width, synchronized with the sidebar progress bar and immediate completion updates.
  - Automatically expand the first practical example when the answer becomes visible, keep subsequent examples collapsed, preserve manual expand/collapse, hide all when answer is hidden, and reuse the shared Accordion in Question Reader and Admin Details.
  - Fix spacing between Arabic words and English technical terminology, punctuation placement, and bidirectional text rendering consistently across the platform without altering technical meaning or code.
  - Slightly reduce question title font size with improved line-height, wrapping, visual hierarchy, and responsive typography.
  - Replace the numeric badge beside `"أمثلة تطبيقية"` with a readable Arabic count (`"مثال واحد"`, `"مثالان"`, `"3 أمثلة"`, `"11 مثالًا"`) using a reusable Arabic pluralization utility.
  - Move the sidebar toggle closer to the sidebar itself (intuitive in both expanded and collapsed states), preserving button design, persisted preference, sticky sidebar, and mobile drawer (supersedes previous instruction to keep toggle in its original position).
  - Remove original English question/answer content (`"النص الأصلي بالإنجليزية"`, original titles/answers in UI, admin forms, validation, and API responses) while preserving existing DB columns and English technical terms/categories/modules/code.
- **Verification Strategy & Usage Optimization (Permanent Rule — 2026-12-19):**
  - Task-level: run only targeted tests/checks for changed functionality; avoid repeating full suites after every minor change.
  - Batch-level: group related tasks into logical batches and run comprehensive checks (backend/frontend builds & tests, TypeScript, ESLint, E2E/regression) once per batch.
  - Visual & Impeccable: group related visual improvements before running Impeccable (`doctor`, `audit`, `critique`) and capturing representative screenshots; avoid redundant browser sessions.
  - Continuous documentation: update task trackers and handover docs before and after every task/milestone (`IMPLEMENTED` vs `VERIFIED`, changed files, actual results, deferred checks, blockers, next action).
  - Final delivery gate: one comprehensive verification cycle before final delivery, with Repository Cleanup (`T30`) last.
- **Dark Mode Refinement & Shared Feedback System (T48 & T49 — Owner Approved 2026-12-19):**
  - Refine Dark Mode using neutral charcoal surfaces (`#171717` background, `#1f1f21` band, `#282528` card/elevated surface, `#FFF8F0` warm cream text/borders, `#2EE6A6` primary accent, `#FF5A7A` error accent), avoiding pure black and purple undertones, preserving difficulty colors, Neo-Brutalism borders/shadows, and Light Mode.
  - Establish a unified Shared Feedback System (`ErrorState`, `InlineAlert`, `EmptyState`, `AccessDeniedState`, `Skeletons`, `ConfirmModal`, `NotifyToaster` with Lucide icons, and HTTP `400/401/403/404/409/413/415/422/429/500/503`/network/timeout Arabic handling without misleading network messages on server errors).
- **Arabic Module Terminology Update (Owner Approved 2026-12-19):**
  - Replace user-facing Arabic Module terminology across the entire platform: `"الوحدة"` → `"الموضوع"`, `"الوحدات"` → `"الموضوعات"`, `"كل الوحدات"` → `"كل الموضوعات"`, `"اختر الوحدة"` → `"اختر الموضوع"`, `"ابحث في أسئلة الوحدة"` → `"ابحث في أسئلة الموضوع"`, `"أول سؤال في هذه الوحدة"` → `"أول سؤال في هذا الموضوع"`, `"آخر سؤال في هذه الوحدة"` → `"آخر سؤال في هذا الموضوع"`.
  - Keep Category distinct as `"التصنيف"` and preserve internal `Module` / `SubCategory` entity, DB schema, API contracts, and routes.
- **Persistent View Preferences & Question Card Redesign (T51 — Owner Approved 2026-12-19):**
  - Persist `table`/`grid` `ViewMode` independently per page (`questions`, `categories`, `users`) in `localStorage` via `useSyncExternalStore` without hydration flash, defaulting to `table`.
  - Adopt the first Question Card design: header (`LevelBadge` + `StatusBadge`), content (balanced title, separate `التصنيف` and `الموضوع` lines, `ExamplesCount` via `formatExamplesCount`), footer (creation date, divider, View/Edit buttons, three-dot `popover` action menu), and Neo-Brutalism micro-interactions (`150ms–250ms`, `prefers-reduced-motion` compliant).
- **Question References & Angular Question Bank (T52 — Owner Approved 2026-12-19):**
  - Implement reusable `QuestionReference` entity (`20261219165924_AddQuestionReferences`), HTTP/HTTPS validation, partial-update safety, `"المصادر والمراجع"` Reader/Admin Details section, and `QuestionReferencesEditor`.
  - Curate 60 supplied Angular questions (preserving original Arabic teaching style, removing series commentary, correcting technical accuracy, merging 4 duplicates into 56 unique self-contained questions across 15 topics, 60 practical examples/common mistakes, 65 official `angular.dev` references, source attribution `https://lnkd.in/dcPQtQVD`), imported as Draft (`IsActive = false`) via idempotent Development `AngularQuestionSeeder`.
- **Category-Based Automatic Seeding (T54 — Owner Approved 2026-12-19):**
  - Remove `--seed-questions`, `--seed-angular`, and `--seed-drafts` CLI flags; `DbSeeder` automatically runs `QuestionSeeder` and `QuestionExampleSeeder` on startup in `Development` only (zero question seeding in `Production`).
  - `QuestionSeeder` groups all `*.seed.json` files by category and skips any category that already contains >= 1 question (Draft or Published), using per-category transactions and `sp_getapplock` concurrency protection.

## Pending (final cleanup only)

| # | Topic | Current implementation | Risk | Options | Recommendation |
|---|---|---|---|---|---|
| 14 | Final repository cleanup (T30) | Not started; blocked until T37–T46 & verification complete | Stale docs and files remain | Present candidate list with evidence and wait for owner approval | Wait for approval |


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

Owner approved (2026-12-19):
- Restore the original 60 Angular questions in their original order, with a schema migration, and publish all of them (Angular only).
- Restyle dark mode on the personal portfolio theme (read-only reference); light mode unchanged.

Implementation choices, open to change:
- "Select all results" fetches the matching IDs and acts on that snapshot; cap 5000.
- Bulk operations are Admin only; one unknown ID fails the whole request.
- Three merged Angular questions were split back; new records have new SeedKeys.
