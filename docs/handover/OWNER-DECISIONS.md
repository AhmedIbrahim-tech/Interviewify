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
- Visual identity: **Ink & Cream neo-brutalism**, full specification in `Client/DESIGN.md`. Cream `#FFF8F0`, band `#F6EEE4`, sheet `#FFFFFF`, ink `#1A1523`, mint `#2EE6A6`, sun `#FFE566`, lime `#D6E673`, coral `#FF6B88`, mint-deep `#0A6B49`, coral-deep `#A81F42`; dark values in the DESIGN.md table. 2px outlines, hard shadows without blur, Bricolage Grotesque, Nunito, Cairo.
- Keep the Interviewify wordmark exactly. Brand icon: bold slightly italic lowercase "ify", ink on mint, rounded square, hard shadow, SVG, used in navbar, favicon and app icons.
- Light and dark, WCAG 2.2 AA, 320–1920px, reduced motion. Use Impeccable for design work, including audit, critique, polish and all 69 earlier findings.
- Product experience phase 1: study mode, practice mode, review. Curriculum section freely redesigned with real data.
- Context-aware localization approved; database changes need backup and approval.

### Data and repository
- Draft sample questions: development only, idempotent, never published automatically. Existing content preserved.
- Preserve owner changes. Never modify MasterTemplate. No push or deployment without explicit approval. One local checkpoint before refactoring was approved (`c812905`); a second local checkpoint `74761f5` was made under the same approval. The owner then approved the handover baseline checkpoint `BASELINE_HASH` (local only, not a release). Ask before further commits.
- Cleanup and delivery readiness is last.
- No destructive database operations; no global machine changes; do not weaken tests or validation.

## Pending (do not implement without approval; they do not block other work)

The recommendations are suggestions, not decisions.

| # | Topic | Current implementation | Risk | Options | Recommendation |
|---|---|---|---|---|---|
| 7 | State management | Redux Toolkit for auth and lookups, `redux-persist` for auth, a small `useQuery` hook for lists | Hand-written fetching hook has no cache; tokens in localStorage | Keep; RTK Query; TanStack Query | Keep until a caching need appears |
| 8 | CQRS / MediatR | Feature services | MasterTemplate divergence; MediatR 14 licensing | Keep services; MediatR 12; MediatR 14; own handlers | Keep services |
| 9 | Dependency injection | `AddApplication`, `AddInfrastructure`, API extensions | Manual registration | Keep; assembly scanning | Keep |
| 10 | API response architecture | `ApiResult<T>` with code, fieldErrors, traceId | Not ProblemDetails or `GenericBaseResponse` | Keep; migrate (breaks client) | Keep |
| 11 | Validation and exceptions | FluentValidation via `ValidationFilter`; `ApiExceptionHandler` | Differs from MasterTemplate | Keep; pipeline behaviors | Keep |
| 12 | Authentication and authorization | JWT, rotating refresh tokens, BCrypt, roles | See the two issues below; no lockout | Keep and harden; Identity | Keep and harden |
| 13 | Database access | Repositories and unit of work over EF Core | Extra layer | Keep; DbContext in services | Keep |
| 14 | Final repository cleanup | Not started | Stale docs and files remain | Run after 7–13 | Run last |
| A | CORS allows any origin | `ServiceCollectionExtensions.AddApiControllers` | Any website can call the API from a browser (tokens are not cookies, which limits it) | Allow-list from `appsettings` | Allow-list once the production address is known |
| B | Disabled users keep a valid access token | Status checked at login and refresh only; token lives 60 minutes | Suspended or deleted user acts for up to an hour | Check status per request; shorter lifetime; token version | Shorter lifetime plus per-request status check |
| C | `EnsureCreated` although migrations exist | `Infrastructure/Data/DbSeeder.cs` | Migrations are never applied; schema changes will fail or drift. Existing databases may lack `__EFMigrationsHistory` | Switch to `Migrate` with a baseline; keep | Plan a baselined switch to `Migrate`, on a backup first |
| D | `impeccable design-compact` | Not run | None | Run with consent; skip | Skip until docs are final |
| E | Level names and English module names | Arabic levels, English modules | `localization-review.md` still lists both as open | Already answered above | Close the document |
