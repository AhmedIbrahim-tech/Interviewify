# Impeccable audit and critique (Arabic RTL client)

⚠️ DEGRADED: single-context (delegated read-only run). The design review and the detector/browser evidence ran in one context; nothing was saved to `.impeccable/`.

Date 2026-12-19. Target: `Client/src` and the production build at `http://localhost:3100` against `https://localhost:7267` (development database). No source edits, saves or toggles. The run was wrapped up early at the coordinator's request.

## Coverage

- Routes: `/`, `/questions`, `/category/1`, `/subcategory/1`, `/question/1`, `/practice?set=module:1`, `/review` (seeded local ratings, and empty), `/login`, a 404, and the five dashboard pages as admin. Widths 320, 768, 1440, 1920; light and dark (114 renders; the empty review only at 320).
- Per render: axe-core 4.14.1, computed contrast of visible text nodes, horizontal overflow, console and HTTP errors, target sizes, English strings, level labels.
- Extra: Tab order (start of `/`, `/question/1`, `/login`, admin questions), dialog and drawer focus return, create drawers opened without saving, long input in the login fields (not submitted), bidi order measured in Chrome.

### Not evaluated

- Physical touch devices and touch emulation gestures, screen readers, 200% text zoom.
- Loading and server-error states, form validation messages, revealed practice answers and the session summary, fenced code blocks in an answer.
- Edit drawers and delete confirmations; view dialogs for categories, modules and users; card view; pagination and filter interaction; the account menu.
- `/category`, `/subcategory` and `/question` ids other than 1.
- Screenshots were reviewed as contact sheets for 320, 1440 and 1920; 768px was measured only, not looked at.
- `detect` ran on source only (not on the rendered URLs); no live overlay. `doctor` and `polish` were not part of this run.

## Results in brief

| Check | Result |
|---|---|
| Horizontal page overflow | 0 px measured on every render |
| Console errors | none (only the expected 404 response) |
| Text contrast (computed) | 0 failures. Light: ink/cream 16.96, ink-3/cream 6.04, ink-3/band 5.53, on-accent/mint 11.05, on-accent/coral 6.56. Dark: ink/cream 16.15, ink-3/sheet 6.62 |
| axe | no serious or critical; 2 moderate `region` (practice top bar, 404 brand link) |
| Focus | visible on every tabbed control; drawers and dialogs return focus to the opener |
| Targets | one below 24px (P3-1). Many secondary controls are 36 to 43px on phones, which passes WCAG 2.2 AA (24px) |
| Levels | حديث التخرج / مبتدئ / متوسط / خبير, translated and consistent |
| Leftover English UI | none seen; only technology, category and module names, user data, sample e-mail placeholders |

## Audit health score

| # | Dimension | Score | Key finding |
|---|---|---|---|
| 1 | Accessibility | 3 | Shared page titles on public routes |
| 2 | Performance | 3 | Home makes 7 API requests to load every question and answer (source and resource list; no timing test) |
| 3 | Theming | 4 | Tokens throughout; dark theme passes contrast |
| 4 | Responsive | 3 | Header crowds at 320 to 390px |
| 5 | Implementation integrity | 3 | Coherent system; code tokens reorder in Arabic titles; docs lag the product |
| **Total** | | **16/20** | **Good** |

Integrity verdict: **pass**. One product-specific system (ink outlines, hard shadows, level ladder, row lists), no generic filler.

## Critique: Nielsen heuristics

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Tab title does not say where you are (P1-2) |
| 2 | Match with the real world | 3 | `()Equals`, `?int`, `+C# 8` (P2-1) |
| 3 | User control and freedom | 2 | Esc discards a typed draft (P1-1); no undo after publish |
| 4 | Consistency and standards | 3 | Title suffix differs between routes |
| 5 | Error prevention | 2 | P1-1, P2-4 |
| 6 | Recognition over recall | 3 | Admin row actions are icons with tooltips only |
| 7 | Flexibility and efficiency | 3 | Practice shortcuts; no bulk publish seen |
| 8 | Aesthetic and minimalist | 3 | Home stacks search, 6 filter keys, 4 level rungs, 6 topic tabs |
| 9 | Error recovery | 3 | Judged from source only |
| 10 | Help and documentation | 2 | Editor hint, practice keys, login note |
| **Total** | | **27/40** | **Acceptable** |

- Specificity: authored for this product (level ladder, numbered question rows, think/reveal/rate).
- Cognitive load: 2 of 8 fail on the home page (single focus, minimal choices). Moderate.
- Emotional journey: practice ends with a tally (from source); the admin valley is losing a long answer to one Esc.
- Strengths: the reading page; real RTL with isolated LTR runs and mirrored arrows; admin tables restack cleanly at 320px.
- Personas: phone candidate meets a two-line header and cut search placeholders; admin meets P1-1 and P2-4; keyboard user met no blocker.
- Questions: should `/question/[id]` hide the answer first? Does home need both filter keys and search?

## Fixes by priority

### P0
None found.

### P1

**P1-1 Typed content in the question editor is discarded without warning (verified).** Open "Add question", type in the answer, press Esc once, reopen: empty. `Dialog` passes Esc, backdrop, close and Cancel straight to `onClose`.
Fix: in `Client/src/modules/dashboard/questions/components/QuestionEditor.tsx` keep a dirty ref (set on form `onChange`) and route `<Dialog onClose>` and Cancel through `const close = () => { if (!dirty.current || window.confirm(t.common.discardChanges)) onClose(); };`. Add `common.discardChanges: 'لديك تغييرات غير محفوظة. هل تريد تجاهلها؟'` in `Client/src/i18n/ar/dashboard.ts`. The user, category and module drawers use the same `Dialog`; they were not exercised, so check them too.

**P1-2 Public pages share one title (verified; WCAG 2.4.2, level A).** `/`, `/questions`, `/category/1`, `/subcategory/1`, `/question/1`, `/login` and the 404 are all "Interviewify | استعد لمقابلتك القادمة"; `/practice` and `/review` have no site suffix.
Fix: in `Client/src/app/layout.tsx` use `title: { default: siteConfig.fullTitle, template: "%s | Interviewify" }`; export `metadata.title` from `app/(loading)/questions/page.tsx` and `app/(login)/login/page.tsx`; set category, module and question titles from the loaded name (`generateMetadata`, or `document.title` after load); remove the hand-written suffix from dashboard pages.

### P2

**P2-1 Code tokens reorder inside Arabic titles (verified in Chrome).** `Equals()` shows as `()Equals`, `int?` as `?int`, `C# 8+` as `+C# 8`; adding U+200E after the token fixes each.
Fix: in `Client/src/shared/utils/content.ts` return `text: bidi(arabic).replace(/(\w(?:\(\)|\?|\+))/g, "$1\u200E")`. In `Client/src/i18n/ar/dashboard.ts` change `bidiSafe` to `value.replace(/([#+]+|(?<=\w)(?:\(\)|\?))(?![A-Za-z0-9#+])/g, '$1\u200E')` (these exact regexes are untested). Do not add it to `bidi()`: `AnswerContent` runs that over code blocks too.

**P2-2 Public header is crowded at 320 to 390px (verified).** "بنك الأسئلة" and "تسجيل الدخول" wrap to two lines; at 320px the sign-in button sits at x=0, outside the 16px page padding.
Fix: in `Client/src/app/styles/public.css` add `.site-header__link, .site-header__nav .btn { white-space: nowrap; }`; in `Client/src/shared/layouts/SiteHeader.tsx` wrap `common.signIn` in `<span className="site-header__label">` (already hidden below 560px) and give the link `aria-label={common.signIn}`. Re-check 320px after the change.

**P2-3 A long e-mail runs under the mail icon on `/login` (verified).** The input is `dir="ltr"`, so the 2.75rem start padding is on the left while the icon is on the right (14px).
Fix: in `Client/src/app/styles/kit.css` add `.input-wrap > svg ~ .input[type="email"] { padding-inline: 0.875rem 2.75rem; }`.

**P2-4 Publish and suspend take one click (source only, not clicked).** `useQuestionActions.handleToggleStatus` publishes a draft to the public site and the switch in `UserList.tsx` suspends an account, with no confirmation or undo.
Fix: in `modules/dashboard/questions/hooks/useQuestionActions.ts` and `modules/dashboard/users/hooks/useUserActions.ts` use the existing `ConfirmModal` before publishing and before suspending.

### P3

1. Module link in `QuestionDetailView.tsx:114` is 148x22 (spacing exception likely applies): `.reader__index h2 a { display: inline-block; min-height: 24px; }`.
2. Landmarks: make `.session__top` a `<header>` in `PracticeView.tsx`; put the whole 404 content in `<main>` in `app/not-found.tsx`.
3. Reduced motion stops `.spinner` after one 1ms turn (source, `globals.css`): give it an opacity pulse instead.
4. `kit.css:191`: 1.3125rem to 1.375rem; record the 0.875, 0.9375, 1.125 and 1.25rem steps in `DESIGN.md` front matter.
5. Search placeholders are cut on phones (home, question bank, admin questions): shorten the strings in `i18n/ar/`.
6. Doc drift: `DESIGN.md`/`PRODUCT.md` list no practice, review or study mode, `PRODUCT.md` says bookmarks and progress tracking are not features, the home strategy describes bands rather than topic tabs, and the page-title clamp says 3.5vw (code 4.5vw).
7. `bidi()` puts invisible U+200E into answer code containing `C#` (source): skip code in `AnswerContent.tsx`.
8. Draft titles show literal backticks in admin lists; changing data needs owner approval, or strip them in `displayTitle`.
9. Home loads all questions (`TopicMap.tsx`, `loadQuestions`): load only the selected topic as content grows.
10. A single filter select stretches across the admin page on wide screens: cap `.filters > *`.

Suggested commands: `/impeccable harden` (P1-1, P2-4), `clarify` (P1-2, P2-1), `adapt` (P2-2, P2-3), then `polish`.

## Detector findings (77)

`impeccable detect Client/src`: 77 advisory findings (an earlier run reported 69). 25 false positive, 51 accepted, 1 fix. Many "off the ramp" reports are sizes that the `DESIGN.md` typography table documents but its front matter does not. Paths are relative to `Client/src`.

| # | Rule and value | File:line | Verdict | Reason |
|---|---|---|---|---|
| 1 | font-size `0.9375rem` | app/styles/dashboard.css:17 | accepted | 0.9375rem control/dense-text step (sidebar link); add to DESIGN.md |
| 2 | font-size `0.875rem` | app/styles/dashboard.css:23 | accepted | consistent 0.875rem secondary UI step (dashboard breadcrumb); add to DESIGN.md |
| 3 | font-size `0.8125rem` | app/styles/dashboard.css:39 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 4 | font-size `2rem` | app/styles/dashboard.css:43 | accepted | initial inside the 96px avatar; intentional display step |
| 5 | font-size `1.75rem` | app/styles/dashboard.css:56 | false positive | documented dashboard page title 1.75rem |
| 6 | font-size `0.875rem` | app/styles/dashboard.css:63 | accepted | consistent 0.875rem secondary UI step (result summary); add to DESIGN.md |
| 7 | font-size `0.8125rem` | app/styles/dashboard.css:71 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 8 | font-size `0.8125rem` | app/styles/dashboard.css:92 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 9 | font-size `1.125rem` | app/styles/dashboard.css:102 | accepted | 1.125rem small-heading step (card title); add to DESIGN.md |
| 10 | font-size `0.875rem` | app/styles/dashboard.css:103 | accepted | consistent 0.875rem secondary UI step (card description); add to DESIGN.md |
| 11 | font-size `1.5rem` | app/styles/dashboard.css:109 | accepted | count tile numeral; intentional display step |
| 12 | font-size `1.375rem` | app/styles/dashboard.css:113 | false positive | documented 1.375rem Section title |
| 13 | font-size `1.25rem` | app/styles/dashboard.css:119 | accepted | 1.25rem sub-section step (profile name); add to DESIGN.md |
| 14 | font-size `0.875rem` | app/styles/dashboard.css:120 | accepted | consistent 0.875rem secondary UI step (settings subline); add to DESIGN.md |
| 15 | font-size `1.125rem` | app/styles/dashboard.css:137 | accepted | 1.125rem small-heading step (source heading); add to DESIGN.md |
| 16 | font-size `0.9375rem` | app/styles/kit.css:9 | accepted | 0.9375rem control/dense-text step (button); add to DESIGN.md |
| 17 | font-size `0.8125rem` | app/styles/kit.css:23 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 18 | font-size `0.875rem` | app/styles/kit.css:43 | accepted | consistent 0.875rem secondary UI step (field label); add to DESIGN.md |
| 19 | font-size `0.8125rem` | app/styles/kit.css:44 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 20 | font-size `0.9375rem` | app/styles/kit.css:49 | accepted | 0.9375rem control/dense-text step (input text); add to DESIGN.md |
| 21 | font-size `0.8125rem` | app/styles/kit.css:53 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 22 | font-size `0.875rem` | app/styles/kit.css:79 | accepted | consistent 0.875rem secondary UI step (segmented control); add to DESIGN.md |
| 23 | font-size `0.8125rem` | app/styles/kit.css:88 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 24 | font-size `1.25rem` | app/styles/kit.css:117 | accepted | 1.25rem sub-section step (panel title); add to DESIGN.md |
| 25 | font-size `1.125rem` | app/styles/kit.css:126 | accepted | 1.125rem small-heading step (row number); add to DESIGN.md |
| 26 | font-size `1.0625rem` | app/styles/kit.css:128 | false positive | documented 1.0625rem reading size, used for row titles |
| 27 | font-size `0.8125rem` | app/styles/kit.css:129 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 28 | font-size `0.9375rem` | app/styles/kit.css:136 | accepted | 0.9375rem control/dense-text step (table body); add to DESIGN.md |
| 29 | font-size `0.8125rem` | app/styles/kit.css:137 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 30 | font-size `0.875rem` | app/styles/kit.css:141 | accepted | consistent 0.875rem secondary UI step (table footer); add to DESIGN.md |
| 31 | font-size `1.25rem` | app/styles/kit.css:149 | accepted | 1.25rem sub-section step (empty-state title); add to DESIGN.md |
| 32 | font-size `1.375rem` | app/styles/kit.css:172 | false positive | documented 1.375rem Section title |
| 33 | font-size `0.875rem` | app/styles/kit.css:173 | accepted | consistent 0.875rem secondary UI step (dialog description); add to DESIGN.md |
| 34 | font-size `1.25rem` | app/styles/kit.css:181 | accepted | 1.25rem sub-section step (wordmark); add to DESIGN.md |
| 35 | radius `6px` | app/styles/kit.css:183 | accepted | 6px on the wordmark tab, part of the pinned brand drawing |
| 36 | font-size `1.0625rem` | app/styles/kit.css:186 | false positive | documented 1.0625rem answer size |
| 37 | font-size `0.9375rem` | app/styles/kit.css:188 | accepted | 0.9375rem control/dense-text step (compact answer); add to DESIGN.md |
| 38 | font-size `1.5rem` | app/styles/kit.css:190 | accepted | answer h1 in the Markdown hierarchy; intentional display step |
| 39 | font-size `1.3125rem` | app/styles/kit.css:191 | fix (P3) | one-off 1.3125rem next to the 1.375rem section step; use 1.375rem |
| 40 | font-size `1.125rem` | app/styles/kit.css:192 | accepted | 1.125rem small-heading step (answer h3); add to DESIGN.md |
| 41 | font `Cascadia Code` | app/styles/kit.css:196 | false positive | Cascadia Code is named in the DESIGN.md code row |
| 42 | radius `5px` | app/styles/kit.css:196 | accepted | 5px on inline code; 8px would pill a ~20px run |
| 43 | font-size `0.8125rem` | app/styles/kit.css:198 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 44 | font-size `0.875rem` | app/styles/kit.css:199 | false positive | documented 0.875rem code size |
| 45 | font-size `0.9375rem` | app/styles/public.css:14 | accepted | 0.9375rem control/dense-text step (header link); add to DESIGN.md |
| 46 | font-size `0.8125rem` | app/styles/public.css:21 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 47 | font-size `0.8125rem` | app/styles/public.css:31 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 48 | font-size `clamp(2.6rem, 6vw, 4.75rem)` | app/styles/public.css:36 | false positive | exactly the documented Hero clamp |
| 49 | font-size `1.125rem` | app/styles/public.css:38 | accepted | 1.125rem small-heading step (hero lead); add to DESIGN.md |
| 50 | font-size `0.875rem` | app/styles/public.css:44 | accepted | consistent 0.875rem secondary UI step (filter key); add to DESIGN.md |
| 51 | font-size `1.25rem` | app/styles/public.css:48 | accepted | 1.25rem sub-section step (ladder title); add to DESIGN.md |
| 52 | font-size `1.5rem` | app/styles/public.css:51 | accepted | ladder rung name; intentional display step |
| 53 | font-size `0.875rem` | app/styles/public.css:52 | accepted | consistent 0.875rem secondary UI step (ladder caption); add to DESIGN.md |
| 54 | font-size `clamp(1.75rem, 3vw, 2.5rem)` | app/styles/public.css:64 | accepted | fluid public section heading; intentional display step |
| 55 | font-size `1.375rem` | app/styles/public.css:65 | false positive | documented 1.375rem Section title |
| 56 | font-size `0.8125rem` | app/styles/public.css:73 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 57 | font-size `clamp(1.375rem, 2.4vw, 1.75rem)` | app/styles/public.css:80 | accepted | fluid topic panel heading; intentional display step |
| 58 | font-size `0.875rem` | app/styles/public.css:93 | accepted | consistent 0.875rem secondary UI step (public breadcrumb); add to DESIGN.md |
| 59 | font-size `clamp(1.9rem, 4.5vw, 3rem)` | app/styles/public.css:98 | false positive | documented Page title endpoints; only the vw term differs (4.5 vs 3.5), see P3 doc drift |
| 60 | font-size `clamp(1.9rem, 4.5vw, 3rem)` | app/styles/public.css:103 | false positive | documented Page title endpoints; only the vw term differs (4.5 vs 3.5), see P3 doc drift |
| 61 | font-size `1.125rem` | app/styles/public.css:113 | accepted | 1.125rem small-heading step (index heading); add to DESIGN.md |
| 62 | font-size `0.875rem` | app/styles/public.css:115 | accepted | consistent 0.875rem secondary UI step (question index item); add to DESIGN.md |
| 63 | font-size `clamp(1.625rem, 3.6vw, 2.5rem)` | app/styles/public.css:125 | accepted | fluid question title, long titles need a smaller ceiling; intentional display step |
| 64 | font-size `1.25rem` | app/styles/public.css:129 | accepted | 1.25rem sub-section step (answer sheet title); add to DESIGN.md |
| 65 | font-size `0.8125rem` | app/styles/public.css:136 | false positive | documented 0.8125rem Meta/labels size (DESIGN.md type table) |
| 66 | font-size `0.9375rem` | app/styles/public.css:137 | accepted | 0.9375rem control/dense-text step (pager title); add to DESIGN.md |
| 67 | font-size `0.875rem` | app/styles/public.css:140 | accepted | consistent 0.875rem secondary UI step (pager end note); add to DESIGN.md |
| 68 | font-size `clamp(2.25rem, 4.5vw, 3.75rem)` | app/styles/public.css:154 | accepted | one-off login slogan; intentional display step |
| 69 | font-size `2.5rem` | app/styles/public.css:161 | accepted | login h1, inside the page-title range; intentional display step |
| 70 | font-size `4rem` | app/styles/public.css:173 | accepted | decorative 404 numeral; intentional display step |
| 71 | font-size `1.75rem` | app/styles/public.css:174 | accepted | 404 heading, equals the dashboard title step; intentional display step |
| 72 | font-size `1.25rem` | app/styles/study.css:25 | accepted | 1.25rem sub-section step (session title); add to DESIGN.md |
| 73 | font-size `0.875rem` | app/styles/study.css:27 | accepted | consistent 0.875rem secondary UI step (session progress); add to DESIGN.md |
| 74 | font-size `clamp(1.375rem, 3.5vw, 2rem)` | app/styles/study.css:33 | accepted | fluid practice question title; intentional display step |
| 75 | font-size `0.875rem` | app/styles/study.css:35 | accepted | consistent 0.875rem secondary UI step (session meta); add to DESIGN.md |
| 76 | font-size `0.875rem` | app/styles/study.css:49 | accepted | consistent 0.875rem secondary UI step (tally label); add to DESIGN.md |
| 77 | font-size `2rem` | app/styles/study.css:50 | accepted | tally numeral; intentional display step |

Questions skipped: delegated run.
