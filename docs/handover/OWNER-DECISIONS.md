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
