# Interviewify — Engineering Rules

Arabic-only (RTL) interview preparation app: ASP.NET Core 10 API (`Backend/API`, `Backend/Application`, `Backend/Domain`, `Backend/Infrastructure`), Next.js 16 client (`Frontend`), tests in `Backend/Tests` and `Frontend`.

The architecture follows `D:\Projects\MasterTemplate` where it fits this product. MasterTemplate is a read-only reference.

## Backend

- Dependencies: `API → Application, Infrastructure`; `Infrastructure → Application, Domain`; `Application → Domain`. `Domain` depends on nothing.
- Namespaces are file-scoped and match the folder.
- `Application/Abstractions` holds the contracts Infrastructure implements. Each feature lives in `Application/Features/<Feature>/{Services,DTOs/Requests,DTOs/Responses,Queries,Validators,Mapping}`.
- Naming: `<Verb><Entity>Request`, `<Entity>Response`, `<Entity>Query`, `<Entity>Mappings`, `I<Name>Service`.
- Classes are `sealed`; prefer primary constructors. Nullable reference types stay enabled.
- Controllers are thin and call a service. Route strings live in `API/Routing/Router.cs`. Entities never leave the service layer.
- Every request body and query object has a FluentValidation validator, run by `ValidationFilter`.
- Every response is `ApiResult<T>` with a matching HTTP status, a stable `code` and an Arabic `message`. Never return 200 for a failure and never expose exception details.
- List endpoints bind a `PageQuery` subclass with `[FromQuery]`; filter, sort and page in the database with a deterministic tie-breaker. `pageSize` is capped at 100.
- Updates: an absent or `null` field is unchanged, `""` clears an optional text field, and `version` guards against lost updates (`409 stale_data`).
- Comments explain why, not what.

## Frontend

- `app/` holds routes and layouts only. A page renders a view from `modules/<feature>/views`.
- A feature owns `modules/<feature>/{views,components,hooks,services,types}`. Code used by two or more features lives in `shared/` (`components`, `layouts`, `hooks`, `utils`, `services`, `types`). A module never imports another module.
- The Axios client, error helpers and every endpoint path live in `lib/api/{api,errors,router}.ts`.
- Views compose; hooks hold state and data loading; services are the only callers of the Axios client; endpoint paths come from one router file.
- No `any`, no `eslint-disable`. Filters, search, sort and page are kept in the URL.
- All UI text is Arabic. Technology names and established technical terms stay in English, isolated with `dir="ltr"` or `<bdi>`.
- Visual rules: `DESIGN.md` (Ink & Cream). Use logical CSS properties. Target WCAG 2.2 AA from 320px to 1920px.

## Platform and configuration

- The backend stays on .NET 10 (LTS). Do not move to .NET 11; NuGet packages stay on versions compatible with .NET 10.
- Configuration lives in `appsettings.json` and `appsettings.<Environment>.json`, bound to typed options where it has a shape (`JwtSettings`, `RateLimitingOptions`).
- Do not introduce Secret Manager, Azure Key Vault or mandatory environment variables without owner approval (owner decision).
- Accepted risk: the JWT signing key and connection string are tracked in git. Anyone who can read the repository or its history can forge tokens, including administrator tokens, for any deployment that uses this key. Do not add further credentials to these files, and do not change the strategy without approval.

## Data and security

- No database content or schema changes without owner approval and a verified backup.
- Sample accounts and draft questions are seeded only in Development. Drafts are never published automatically.
- Do not put sensitive data in URLs.

## Verification

- `dotnet build Backend/API` with 0 warnings; `dotnet test Backend/Tests/API.Tests -c Release` (throwaway LocalDB database).
- In `Frontend`: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm audit`.
- End to end: `dotnet build Backend/API -c Release`, `pnpm --dir Frontend build`, `pnpm --dir Frontend start -p 3100`, then `pnpm --dir Frontend test:e2e` (headless Chrome over a throwaway database; needs LocalDB and `sqlcmd`).
- Never weaken a test or suppress a diagnostic to make a check pass.
- No push or deployment without the owner's explicit approval.

### Verification Strategy & Usage Optimization (Permanent Rule)

- **Task-level:** Run only targeted tests/checks relevant to the changed functionality; do not automatically re-run the entire suite after every minor change.
- **Batch-level:** Group related tasks into logical batches, then run comprehensive checks (backend/frontend builds & tests, TypeScript, ESLint, E2E/regression) once per batch without duplicating already-passing runs.
- **Visual & Impeccable:** Group related visual changes before running Impeccable (`doctor`, `audit`, `critique`) and capturing representative screenshots; avoid redundant browser sessions.
- **Status accuracy:** Use `IMPLEMENTED` when code is complete but verification is pending, and `VERIFIED` only after all applicable checks pass with recorded evidence; explicitly record deferred checks.
- **Final delivery gate:** Run one comprehensive verification cycle (builds, full tests, E2E/regression, security/dependency audits, DB migration check, accessibility, responsive light/dark, Impeccable, final screenshots) before delivery, with Repository Cleanup (`T30`) as the final task.

## MasterTemplate rules adopted vs. preserved Interviewify choices

The owner approved full architectural alignment with `D:\Projects\MasterTemplate` (strictly read-only reference), preserving Interviewify's .NET 10, React 19.3.1, Next.js 16.5.3, pnpm, Arabic-only RTL, Ink & Cream UI/UX, and JWT + BCrypt auth stack:

| Area | Adopted from MasterTemplate | Notes |
|---|---|---|
| CQRS & MediatR | `MediatR` 12.4.1 (Apache-2.0) + `ValidationBehavior` + `Features/<F>/{Commands,Queries}` | Free open-source version; no paid MediatR 14 license |
| API response contract | `GenericBaseResponse<T>` + `ValidationError` + `ResponseHandler` | Client `lib/api/errors.ts` and tests updated in lockstep |
| Controllers | `ApiControllerBase` delegating via `_mediator.Send(...)` | Route prefix remains `api/` |
| Data access & UoW | `IGenericRepository<T>`, `IUnitOfWork` (transactions + post-commit), EF `IEntityTypeConfiguration<T>` | Existing schema and database data preserved |
| Style | `GlobalUsings.cs` per project, `sealed` handlers, primary constructors | Consistent with MasterTemplate `.agents/rules/backend-dotnet.md` |
| Preserved UI / Auth | Tailwind + Ink & Cream (`DESIGN.md`), Arabic-only RTL, existing JWT + BCrypt | No MUI, Modernize, ASP.NET Core Identity, or English UI |

## Cross-tool continuity and documentation

- Both Claude Code and Antigravity must keep repository documentation as the shared source of truth for implementation progress, approved requirements, verification evidence, and remaining tasks. Conversation history is never the sole record.
- Continuously maintain `docs/handover/RESUME-INSTRUCTIONS.md`, `docs/handover/HANDOVER.md`, `docs/handover/TASK-TRACKER.md`, `docs/handover/OWNER-DECISIONS.md`, `docs/handover/VERIFICATION-REPORT.md`, `docs/handover/ANTIGRAVITY-INSTRUCTIONS.md`, and `docs/redesign/TRACKER.md`.
- Update documentation before starting a new task, after completing each task or milestone, after integrating subagent work, after running verification, and after discovering a blocker or receiving a new owner decision.
- Only `VERIFIED` tasks with recorded verification evidence (executed against the current source) count as completed. Mark historical verification results as outdated if source files change afterward.
