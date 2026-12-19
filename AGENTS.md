# Interviewify — Engineering Rules

Arabic-only (RTL) interview preparation app: ASP.NET Core 10 API (`API`, `Application`, `Domain`, `Infrastructure`), Next.js 16 client (`Client`), tests in `Tests`.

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

- `dotnet build API` with 0 warnings; `dotnet test Tests/API.Tests -c Release` (throwaway LocalDB database).
- In `Client`: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm audit`.
- End to end: `dotnet build API -c Release`, `pnpm build`, `pnpm start -p 3100`, then `pnpm test:e2e` (headless Chrome over a throwaway database; needs LocalDB and `sqlcmd`).
- Never weaken a test or suppress a diagnostic to make a check pass.
- No push or deployment without the owner's explicit approval.

## MasterTemplate rules not adopted

| MasterTemplate | Interviewify | Reason |
|---|---|---|
| MediatR, CQRS folders, validation behaviors | Services + `ValidationFilter` | Owner decision: no MediatR until licensing is evaluated |
| `GenericBaseResponse<T>`, RFC 7807 | `ApiResult<T>` | Replacing the response contract is not approved |
| ASP.NET Core Identity, lockout, permissions | Existing JWT + BCrypt, login rate limit | Replacing authentication is not approved |
| MUI, Modernize, dark theme (MT-002, 011, 014, 032) | Tailwind and Ink & Cream | Approved Interviewify identity |
| Arabic/English and translation parity (MT-003, 008, 009) | Arabic only | Owner decision |
| Unit of Work post-commit actions, `StoredFiles`, SignalR | Not used | No feature needs them |
| `GlobalUsings.cs` | File-level `using` directives | Optional style change, not yet approved |
| `api/v1/` route prefix | `api/` | Would break the client contract |
