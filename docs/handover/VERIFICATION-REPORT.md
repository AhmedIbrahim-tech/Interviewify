# Verification report — 2026-12-19

Applies to baseline checkpoint `BASELINE_HASH`; after these runs only documents changed.

## Passed (current working tree)

| Check | Command | Result |
|---|---|---|
| Backend build | `dotnet build API -c Release` | 0 warnings, 0 errors |
| Backend integration tests (there are no separate unit tests) | `dotnet test Tests/API.Tests -c Release` | 27 passed, 0 failed, 0 skipped |
| NuGet audit | `dotnet list Interviewify.slnx package --vulnerable --include-transitive` | no vulnerable packages |
| TypeScript | `cd Client; pnpm exec tsc --noEmit` | clean |
| ESLint | `pnpm lint` | 0 errors, 0 warnings |
| Frontend unit and component tests | `pnpm test` | 28 passed in 10 files |
| Frontend audit | `pnpm audit` | no known vulnerabilities |

## Passed earlier in this session, on the same application source

| Check | Command | Result |
|---|---|---|
| Production build | `pnpm build` (after the module restructure; only `e2e/`, `package.json` dev entries and docs changed since) | success |
| End to end | `pnpm test:e2e` with the client on :3100 | 14 passed, 0 failed. Throwaway database dropped afterwards. First two runs failed 4 and 1 tests; all were wrong selectors or assertions in the new test script |
| Axe (serious/critical) and overflow | part of e2e | 13 routes, light and dark, 320 and 1440: none |
| Live API, real database | temporary script | admin login; public 73, admin 93 (20 drafts); drafts 404 to visitors; bad page 400; anonymous users 401; partial update changed only title and version; stale update 409; title restored |
| Database persistence | SQL | seeder added 20; checksum of the 73 original questions unchanged; backup `RESTORE VERIFYONLY` valid |
| Authentication and authorization | integration tests | wrong password, refresh rotation, logout revocation, visitor/reader refusal, suspended login, self-lockout, login 429, no sample accounts in Production |
| Impeccable audit and critique | agent, `docs/redesign/impeccable-audit.md` | 16/20 and 27/40; 114 renders: no overflow, no computed contrast failures; degraded single-context run |
| Impeccable doctor | `impeccable doctor --target Client/src/app` | 2 findings on DESIGN.md (dead paths since fixed, sprawl) |

## Partially executed
- Browser verification: automated only. No human visual review by the coordinator. Not covered: touch, screen readers, 200% zoom, loading and error states, form validation, most drawers and dialogs, card view, pagination and filter interaction, account menu, ids other than 1.
- Regression: automated suites only.

## Not executed
- Impeccable polish (no fixes applied from the audit); rerun of doctor and detect after fixes.
- Docker build of the API.
- Investigation of the intermittent dashboard failure.
- 500 error handler test; network and timeout messages in a browser.
- Tests of the split dashboard hooks.

## Unresolved issues
- P1: question editor discards input on Esc without confirmation; public pages share one title.
- P2: code tokens reordered in Arabic titles; header at 320px; login email under icon; publish/suspend without confirmation.
- Header review badge counts deleted or unpublished questions.
- A direct link to a published question in a hidden category still opens it.
- `e2e/run.mjs` assumes Chrome at its default Windows path (`CHROME` overrides).

## Failed commands during the session (all resolved)
Backend build broke after the restructure (`JwtTokenService._settings`); e2e selector errors; a `sqlcmd` flag conflict. None is outstanding.
