# Interviewify — consolidated task tracker

Snapshot 2026-12-19. Statuses: NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, BLOCKED, PENDING OWNER DECISION.
Only VERIFIED counts. `docs/redesign/TRACKER.md` carries the same IDs and statuses.

**Approved tasks: 36. VERIFIED 11. IMPLEMENTED 16. IN PROGRESS 6. NOT STARTED 2. BLOCKED 1.**
**Verified completion: 11 / 36 = 31%.** Pending owner decisions are counted separately in `OWNER-DECISIONS.md`.

Paths are relative to `D:\Projects\Interviewify`. Evidence details are in `VERIFICATION-REPORT.md`.

## Summary

| ID | Task | Status |
|---|---|---|
| T01 | Frontend matches the new API contracts | IMPLEMENTED |
| T02 | Restart the outdated API and run current code | VERIFIED |
| T03 | Intermittent dashboard verification failure | NOT STARTED |
| T04 | Frontend dependency upgrade and vulnerabilities | VERIFIED |
| T05 | NuGet on .NET 10, no vulnerabilities | VERIFIED |
| T06 | Query parameters: backend | VERIFIED |
| T07 | Query parameters: frontend, URL as source of truth | IMPLEMENTED |
| T08 | Draft seeder (development only, idempotent) | VERIFIED |
| T09 | Run the seeder on the local database | VERIFIED |
| T10 | Update integrity and data-loss prevention | IMPLEMENTED |
| T11 | Status codes, Arabic messages, errors | IMPLEMENTED |
| T12 | Security fixes | VERIFIED |
| T13 | Arabic-only, RTL, database content | IMPLEMENTED |
| T14 | Study mode | IMPLEMENTED |
| T15 | Practice, review, learning progress | IMPLEMENTED |
| T16 | Curriculum ("browse by technology") redesign | IMPLEMENTED |
| T17 | Visual identity, responsive, WCAG 2.2 AA | IN PROGRESS |
| T18 | Impeccable doctor, audit, critique, polish, 69 findings | IN PROGRESS |
| T19 | Architecture 1: backend architecture | VERIFIED |
| T20 | Architecture 2: frontend architecture | IMPLEMENTED |
| T21 | Architecture 3: module and feature organization | IMPLEMENTED |
| T22 | Architecture 4: naming conventions | IMPLEMENTED |
| T23 | Architecture 5: coding standards and `AGENTS.md` | IMPLEMENTED |
| T24 | Architecture 6: views, hooks, services, utils, shared | IN PROGRESS |
| T25 | ESLint with no suppressions | VERIFIED |
| T26 | Backend automated tests | VERIFIED |
| T27 | Frontend and end-to-end tests | IN PROGRESS |
| T28 | PRODUCT.md, DESIGN.md, PROGRESS.md, API docs | IN PROGRESS |
| T29 | Final regression gate and report | NOT STARTED |
| T30 | Repository cleanup and delivery readiness (last) | BLOCKED |
| T31 | The "ify" brand icon | IMPLEMENTED |
| T32 | Redesign the confusing highlighted area (icons and legend) | IMPLEMENTED |
| T33 | Screenshots before and after | IN PROGRESS |
| T34 | Verification of the dashboard redesign and Arabic | IMPLEMENTED |
| T35 | Arabic difficulty levels everywhere | IMPLEMENTED |
| T36 | Read-only MasterTemplate status report | VERIFIED (delivered in chat) |

T33 and T34 had been folded into other rows before; they are listed separately so they are not lost.

## Previously reported as done but not sufficiently verified

- **Study, practice, review (T14, T15)** and **curriculum redesign (T16, T32)**: earlier reported implemented; only the paths covered by `e2e/run.mjs` have been exercised. No visual review.
- **Arabic localization (T13)**: database rows have Arabic text; the wording quality and UI leftovers are not reviewed. `docs/redesign/localization-review.md` still says "waiting for approval" although the owner approved it later.
- **Accessibility and responsive (T17)**: earlier axe results were for older UI. Today: no serious/critical axe violations and no overflow at 320 and 1440 only.
- **Update integrity (T10)**: backend verified; only the question editor and the category rename were checked through the UI.
- **The earlier "9 of 30"** used a smaller task list, and the frontend agent's "all done" covered its own brief only.

## Details

For each task: requirement · implementation · files · remaining · depends on · acceptance · evidence · next action.

### T01 API contracts in the frontend — IMPLEMENTED
Paged users, `version`, `""` clears, field errors. Files `Client/src/shared/services`, `shared/utils/formPayloads.ts`, `lib/api/errors.ts`. Evidence: unit tests; e2e create/edit/delete against the real code. Remaining: browser check of user edit, profile edit and clearing a field.

### T02 Run current code — VERIFIED
Old `API.exe` stopped with approval; rebuilt API served the lists, login, swagger. Next: restart after any backend change.

### T03 Intermittent dashboard failure — NOT STARTED
Requirement: find and fix the root cause of the earlier intermittent dashboard verification failure (exit 1 with output suppressed). Scripts involved were temporary (`dash-interact*.mjs` in a session scratchpad, not in the repo). Not reproduced, root cause unknown. Acceptance: reproduce or show repeated clean runs, cause written down. Next: run `pnpm test:e2e` 10 times and capture every failure; exercise a cold start of `next dev` plus API.

### T04 Frontend upgrade — VERIFIED
next 16.5.3, react/react-dom 19.3.1, TypeScript 6.0.3, pnpm only. Audit 49 → 0, no overrides. Files `Client/package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`. Keep these versions.

### T05 NuGet — VERIFIED
All on latest .NET 10 compatible versions, 0 vulnerable. Do not move to 11.

### T06 Backend query parameters — VERIFIED
`Application/Common/PageQuery.cs`, feature `Queries/`, `Infrastructure/Repositories`. Integration tests cover filtering, search, sort, paging, invalid input, hidden categories.

### T07 Frontend query parameters — IMPLEMENTED
URL state via `shared/hooks/useUrlQuery.ts`, `shared/utils/listQuery.ts`. Remaining: browser checks of Back/Forward, refresh, combined filters, sort, debounce and stale responses on public bank and three dashboard lists. Next: add e2e scenarios.

### T08, T09 Draft seeder — VERIFIED
`Infrastructure/Data/DraftQuestionSeeder.cs`. 20 added locally; the 73 existing rows unchanged (checksum); drafts hidden from visitors including direct URL; admin sees them. Owner still to review the draft wording.

### T10 Update integrity — IMPLEMENTED
Backend: tracked updates, partial semantics, `version` → 409, delete guards; integration tests and live partial update. UI: question title edit changes only that field; category rename and user create/delete work. Remaining: module, user and profile edit forms, photo upload, "clear a field", stale-edit message, all in the browser. Next: e2e scenarios on the throwaway database.

### T11 Status codes and messages — IMPLEMENTED
`API/ErrorHandling`, `API/Filters`, `Application/Common/{Messages,ErrorCodes}.cs`, `Client/src/lib/api/errors.ts`. Tests cover 400, 401, 403, 404, 405, 409, 413/415 paths, 429. Remaining: 500 handler test; browser checks of network, timeout and session-expiry messages, duplicate toasts, field errors. Note: responses use `ApiResult`, not ProblemDetails (response architecture is a pending decision).

### T12 Security — VERIFIED
Upload validation and path traversal, admin self-lockout, draft hiding, no sample accounts outside Development, login rate limit, seed-only-in-dev. Pending decisions are separate (`OWNER-DECISIONS.md`).

### T13 Arabic-only, RTL, content — IMPLEMENTED
93/93 questions have Arabic title and answer; category names English. Remaining: human-quality wording review of database text, leftover English UI text, reconcile `localization-review.md`, confirm module names English. `docs/redesign/content-ar.txt` and `DbSeeder.cs` may hold first-draft wording (noted in `PROGRESS.md`): compare with the database before any reseed.

### T14 Study mode / T15 Practice and review — IMPLEMENTED
`modules/catalog`, `modules/practice`, `shared/components/ReviewToggle.tsx`, `shared/utils/{progress,questionBank}.ts`. Progress is per browser (localStorage). E2E covers add-to-review, review list, reveal and rate. Remaining: study-mode interaction, session end summary, repeat weak set, resume link, visual review. Known: header review badge counts deleted or unpublished questions.

### T16 Curriculum redesign / T32 Highlighted area — IMPLEMENTED
`modules/home/components/TopicMap.tsx`, `styles`. Requirement: distinctive, discoverable, real data, both themes, no colour/icon legend needed. Never visually reviewed after implementation. It downloads every published question for counts (fine at this size).

### T17 Identity, responsive, accessibility — IN PROGRESS
Acceptance: `Client/DESIGN.md`, WCAG 2.2 AA, 320–1920, keyboard, reduced motion, both themes. Evidence: axe serious/critical none and no overflow on 13 routes at 320/1440, light and dark. Remaining: 768 and 1920, keyboard pass, reduced motion, contrast review, drawers and dialogs open.

### T18 Impeccable — IN PROGRESS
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

### T19 Backend architecture — VERIFIED
`API/{Controllers,ErrorHandling,Extensions,Filters,Routing}`, `Application/Abstractions`, `Domain/Enums`; namespaces match folders; 0 warnings; 27/27; routes unchanged.

### T20 Frontend architecture / T21 Modules / T22 Naming — IMPLEMENTED
`Client/src/{app,modules,shared,lib/api,store}`; `*.service.ts`, `*.slice.ts`, `useX.ts`. tsc, lint, 28 tests, build, e2e 14/14 pass. Committed in the baseline checkpoint. To become VERIFIED: confirm the dependency rules in `AGENTS.md` by a review (no module imports a module; services are the only Axios callers — both spot-checked by grep) and review names against MasterTemplate.

### T23 Standards — IMPLEMENTED
`AGENTS.md`, `docs/API.md`. Includes the MasterTemplate rules not adopted and why. Remaining: owner review; recheck after T24.

### T24 Views, hooks, services, shared — IN PROGRESS
Done: the three large dashboard pages split into view + hooks + components; services separated; home and question bank have hooks. Remaining: category details, subcategory, question detail, practice, review, overview, settings and login views still hold state and loading inline, against `AGENTS.md`; `TopicMap`, `QuestionEditor`, `QuestionViewModal` not split. Keep markup, classes and copy identical; rerun all checks and e2e.

### T25 ESLint — VERIFIED
0 errors, 0 warnings, no disables, no `any` (was 27 errors, 3 warnings).

### T26 Backend tests — VERIFIED
27 integration tests over a throwaway LocalDB database.

### T27 Frontend and e2e tests — IN PROGRESS
28 unit/component tests; `Client/e2e/run.mjs` 14 scenarios. Remaining: scenarios listed under T07, T10, T11, T14–T17; tests for the split dashboard hooks; Chrome path is hard-coded (override with `CHROME`).

### T28 Documentation — IN PROGRESS
Done: `AGENTS.md`, `docs/API.md`, README install commands, DESIGN.md paths, trackers. Remaining: update `PRODUCT.md`, `DESIGN.md` (implementation map, study and practice pages), `docs/redesign/PROGRESS.md` and `localization-review.md` (outdated), README feature list, `Client/src/theme/THEME.md` (stale names).

### T29 Final gate — NOT STARTED
Everything in `VERIFICATION-REPORT.md` rerun from a clean checkout, then the final report.

### T30 Cleanup — BLOCKED
Waits for decisions 7–13 and all other tasks. Candidates to check, not delete yet: `build-result.txt`, `client-build-result.txt`, older `docs/*.md` analyses, `shared/components/LoadingSpinner.tsx` (unused), `theme/THEME.md`.

### T31 "ify" icon — IMPLEMENTED
`shared/components/Brand.tsx`, `app/icon.svg`, `icon.png`, `favicon.ico`. Remaining: visual check at 16px and in both themes.

### T33 Screenshots — IN PROGRESS
`docs/redesign/screenshots` holds earlier captures; none for the current UI.

### T34 Dashboard redesign and Arabic review — IMPLEMENTED
Arabic dashboard written by an earlier agent; only exercised through e2e flows. Needs a visual and wording review.

### T35 Arabic difficulty levels — IMPLEMENTED
`shared/constants/questionLevels.ts`, `LevelBadge.tsx` show حديث التخرج / مبتدئ / متوسط / خبير. Verify in the browser on every list, filter and editor.

### T36 MasterTemplate status report — VERIFIED
Delivered to the owner in chat; no code change was requested.
