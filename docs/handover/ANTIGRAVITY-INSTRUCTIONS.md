# Instructions for Antigravity

## Before changing anything
1. Read `HANDOVER.md`, `TASK-TRACKER.md`, `OWNER-DECISIONS.md`, `VERIFICATION-REPORT.md` and `/AGENTS.md` (and `Client/DESIGN.md`, `Client/PRODUCT.md` before UI work).
2. Run `git status` and `git log --oneline -3`. The baseline checkpoint is `BASELINE_HASH` (work in progress, not a release); never reset, checkout, clean or stash over uncommitted work.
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
