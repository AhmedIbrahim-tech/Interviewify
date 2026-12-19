# Interviewify master task tracker

Statuses: NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, BLOCKED. Only VERIFIED counts as done.
Recovered on 2026-12-19 from the session history, `docs/redesign/`, git (`794924a`, `c812905`) and the working tree.
Owners: **C** coordinator (backend, Tests, docs), **F** frontend agent (`Client/`).

| ID | Approved requirement | Owner | Status | Depends on | Acceptance and evidence |
|----|----------------------|-------|--------|-----------|-------------------------|
| T01 | Frontend matches the new API contracts (paged users, versions, "" clears) | F | IN PROGRESS | backend | tsc, tests, browser |
| T02 | Restart the outdated API, verify the running app | C | VERIFIED | T01 | owner `dotnet run`/`API.exe` replaced with the rebuilt API; login, lists, swagger checked over HTTPS |
| T03 | Intermittent dashboard verification failure | C | NOT STARTED | T01, T02 | root cause recorded |
| T04 | Frontend upgrade and vulnerability remediation (baseline: 49) | F | IN PROGRESS | | `pnpm audit`, build |
| T05 | NuGet upgrade and vulnerabilities (re-check) | C | VERIFIED | | no vulnerable packages; all on latest 10.x (11.x needs an SDK install and approval); test tooling updated; 26/26 |
| T06 | Query-parameter filtering, search, sort, paging: backend | C | VERIFIED (integration tests) | | `Tests/API.Tests` |
| T07 | Same: frontend with URL as source of truth | F | IN PROGRESS | T06 | tests, browser |
| T08 | Draft seeder: development only, idempotent | C | VERIFIED | | integration test, and real local run |
| T09 | Run the seeder on the local database, check dashboard and public hiding | C | VERIFIED | T02 | backup verified; 20 added; 73 original rows checksum unchanged; drafts 404/hidden to public, listed for admin |
| T10 | Update integrity (partial, clear, stale, rollback) | C/F | backend VERIFIED, forms IN PROGRESS | | tests, browser |
| T11 | Status codes, Arabic messages, no leaks, field errors | C/F | backend IMPLEMENTED, UI IN PROGRESS | | tests, browser |
| T12 | Security: uploads, self-lockout, drafts, seed accounts, login throttling | C | VERIFIED (backend) | | uploads, self-lockout, drafts, 429, no sample accounts outside Development; see findings below |
| T13 | Arabic-only and RTL, context-aware terms, database content | C | IMPLEMENTED | | DB check, browser |
| T14 | Study mode | F | IMPLEMENTED | | browser |
| T15 | Practice mode and review | F | IMPLEMENTED | | tests, browser |
| T16 | Curriculum section redesign | F | IMPLEMENTED | | browser, both themes |
| T17 | Visual identity, `ify` icon, responsive, accessibility | C | IMPLEMENTED (re-verify) | T01 | screenshots, axe |
| T18 | `/impeccable doctor`, audit, critique, polish, 69 findings | C | NOT STARTED | T01 | per-finding record |
| T19 | Architecture 1: backend layers (Abstractions, API folders) | C | VERIFIED | T06 | 0 warnings; 26/26; routes unchanged |
| T20 | Architecture 2: frontend modules | F | NOT STARTED | T01, checkpoint | build, tests, routes |
| T21 | Architecture 3: backend feature folders | C | VERIFIED | | 0 warnings; 26/26 |
| T22 | Architecture 4: naming conventions | C/F | IN PROGRESS | T19, T20 | backend done; frontend with T20 |
| T23 | Architecture 5: coding standards and `AGENTS.md` | C/F | IMPLEMENTED | | `AGENTS.md`, `docs/API.md`; frontend rules apply after T20 |
| T24 | Architecture 6: views, hooks, services, shared | F | NOT STARTED | T20 | boundary check |
| T25 | ESLint 0 errors, 0 warnings, no suppressions (was 27+3) | F | IN PROGRESS | | `eslint .` |
| T26 | Automated tests: backend | C | VERIFIED (26/26) | | `dotnet test`; partial update and 409 also checked on the running API |
| T27 | Automated tests: frontend and end-to-end | F/C | IN PROGRESS | | counts |
| T28 | PRODUCT.md, DESIGN.md, PROGRESS.md, API conventions | C | NOT STARTED | most | review |
| T29 | Final verification gate and report | C | NOT STARTED | all | |
| T30 | Repository cleanup (last; only after all architecture decisions) | C | BLOCKED | owner decisions on the other architecture areas | |

## Waiting for owner decisions (no change without approval)
State management, CQRS/MediatR, DI architecture, response architecture, validation architecture, authentication, database access.

## Owner decisions (approved)
- Backend stays on .NET 10 LTS; no .NET 11. All NuGet packages are on the latest 10.x.
- Configuration stays in `appsettings*.json` with typed options; no Secret Manager, Key Vault or mandatory environment variables.
- The tracked JWT key and connection string are an accepted, documented risk (see `AGENTS.md`).

## Pending owner decisions (do not block other tasks)
- CORS allows any origin; restricting it needs the production client address.
- Suspended or deleted users keep a valid access token until it expires.
- `DbSeeder` uses `EnsureCreated` although migrations exist.

## Notes
- Local database backup before seeding: `D:\Projects\Interviewify-backups\Interviewify-pre-seed-20261219.bak` (contains password hashes; never commit).
- A direct link to a published question in a hidden category still opens it (unchanged behaviour); public lists leave it out.
