---
name: Interviewify — Ink & Cream
description: Warm neo-brutalist study desk for .NET interview preparation.
colors:
  cream: "#FFF8F0"
  band: "#F6EEE4"
  sheet: "#FFFFFF"
  ink: "#1A1523"
  ink-2: "#4A4252"
  ink-3: "#655C6C"
  mint: "#2EE6A6"
  sun: "#FFE566"
  lime: "#D6E673"
  coral: "#FF6B88"
  mint-deep: "#0A6B49"
  coral-deep: "#A81F42"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Cairo, sans-serif"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Nunito, Cairo, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "72px"
---

# Interviewify design system

## Overview

A **study desk**: cream paper, ink outlines, bright index tabs. It should feel like a well-used revision notebook made by someone with taste, not a SaaS template. [slopcheck.dev](https://slopcheck.dev) is the reference for craft (cream, thick ink, offset shadows, chunky type). Its mascot, copy, illustrations, fonts and layouts are not copied.

Brand: the Interviewify wordmark in the display face with "ify" on a mint tab, next to the "ify" lettermark (see Brand icon).

Two modes of surface:

- **Public pages (read).** Expressive: large type, colour slabs, tactile rows.
- **Dashboard (operate).** Same ink and shapes, restrained colour, dense and predictable. Colour means action or state.

## Brand icon

Lowercase "ify", bold and slightly slanted, dark ink `#1A1523` on mint `#2EE6A6`, inside a rounded square with an ink outline and a hard offset shadow. The letters are paths, not a font. Sources: `src/shared/components/Brand.tsx` (inline; the shadow follows `--shadow`) and `src/app/icon.svg` (same drawing; also rendered to `icon.png` and `favicon.ico`). Minimum size 16px. The wordmark is unchanged and always laid out left-to-right.

## Arabic and RTL

- The document is `lang="ar" dir="rtl"`. Use logical properties; mirror only navigational glyphs (arrows, chevrons, sign-in/out), with `.flip-rtl` where the glyph itself must flip.
- Code blocks, inline code, emails, passwords and URLs are left-to-right and isolated. Names ending in symbols (`C#`, `.NET`) pass through `src/shared/utils/bidi.ts`.
- Cairo renders Arabic; Nunito and Bricolage Grotesque render Latin. Font stacks name those families directly (`--stack-body`, `--stack-display`) so Arial-based metric fallbacks never capture Arabic.
- No letter-spacing on Arabic; heading line-height 1.3 or more.
- Terminology follows `docs/redesign/localization-review.md` once approved.

## Colors

| Token | Light | Dark | Use |
|---|---|---|---|
| `--cream` | `#FFF8F0` | `#141315` | Page |
| `--band` | `#F6EEE4` | `#1C1B1F` | Alternate surface, table head, hover |
| `--sheet` | `#FFFFFF` | `#222025` | Panels, fields, dialogs |
| `--ink` | `#1A1523` | `#F6EEE8` | Text and outlines |
| `--ink-2` | `#4A4252` | `#D6CCD2` | Secondary text |
| `--ink-3` | `#655C6C` | `#ADA3AC` | Meta text |
| `--shadow` | `#1A1523` | `#5A5461` | Hard offset shadows |
| `--mint` | `#2EE6A6` | same | Primary action, selection |
| `--sun` | `#FFE566` | same | Highlight, warning, draft |
| `--lime` | `#D6E673` | same | Secondary blocks |
| `--coral` | `#FF6B88` | same | Destructive, emphasis |
| `--mint-deep` | `#0A6B49` | `#6FF0C2` | Success as text |
| `--coral-deep` | `#A81F42` | `#FF9DB0` | Error as text |

Rules:

- Accent fills always carry `--on-accent` (`#1A1523`) text, in both themes.
- Never use mint, sun, lime or coral as text on cream.
- **Level ladder:** Fresh = lime, Junior = mint, Mid-Level = sun, Senior = coral. A level chip also shows its name and 1 to 4 filled bars, so colour is never the only signal.
- **Category tones:** categories rotate mint, sun, coral, lime by position. Tone is identity only, never state.

## Typography

| Role | Face | Size |
|---|---|---|
| Hero | Bricolage Grotesque 800 | `clamp(2.6rem, 6vw, 4.75rem)` |
| Page title | Bricolage Grotesque 800 | `clamp(1.9rem, 4.5vw, 3rem)`; dashboard `1.75rem` |
| Section title | Bricolage Grotesque 700 | `1.375rem` (sub-sections `1.25rem`, card headings `1.125rem`) |
| Body | Nunito 500 | `1rem`; answers `1.0625rem`, line-height 1.75; dense controls `0.9375rem`, secondary UI `0.875rem` |
| Meta, labels | Nunito 700 | `0.8125rem` minimum |
| Code | `ui-monospace, "Cascadia Code", Consolas` | `0.875rem`, always LTR |

Arabic uses Cairo, answer line-height 1.95, no letter-spacing. No uppercase tracked labels and no eyebrow text above headings. Fonts are self-hosted through `next/font`.

## Layout

- Content width 1200px; reading column 46rem; dashboard fluid with a 260px sidebar.
- Spacing comes from the scale. Tight inside a group, generous between groups.
- Public header: logo, Question bank, theme, account. Dashboard: sidebar, slim top bar with breadcrumb, theme and account menu.
- Breakpoints: 640, 900 (dashboard sidebar becomes a drawer), 1100 (question index becomes a drawer).
- Grid and flex children use `min-width: 0`. Tables scroll inside their own frame, never the page.

## Elevation & Depth

Hard shadows, no blur: `--sh-1: 2px 3px 0`, `--sh-2: 4px 5px 0`, `--sh-3: 6px 8px 0`, all `--shadow`.

A shadow means **you can press it** or **it floats** (dialog, menu). Static panels get an outline only.

## Shapes

Outlines: 2px everywhere, 3px on hero-level panels. Radii: 8 (chips, small controls), 12 (fields, rows), 18 (panels, dialogs), pill (buttons only). Tilt of at most 2 degrees on decorative "objects" (the level ladder, the 404 card), never on text blocks.

## Components

- **Buttons** `.btn` with `--primary` (mint), `--ink`, `--danger`, `--ghost`, `--sm`, `--icon`. Hover lifts 1px and grows the shadow; press moves into it. Disabled is flat and faded.
- **Fields** `.field`, `.label`, `.input`, `.select`, `.textarea`, `.switch`, `.search`. Visible label, 44px tall, mint ring on focus. Selects are native.
- **Chips** `.chip` for state (tones), `.level` for the level ladder.
- **Segmented control** `.segmented` for view modes, levels, languages.
- **Panel** `.panel`; **row list** `.rows` / `.row` for questions (the default list, instead of card grids).
- **Table** `.table-wrap` + `.table` with band header and row actions as icon buttons with accessible names.
- **Dialog**: one `<Dialog>` built on native `<dialog>` (focus trap, Esc, focus return). `variant="drawer"` for create and edit forms.
- **States:** `.skeleton` for loading (not spinners inside content), `.empty` with a next action, `.alert` for errors with a retry, `sonner` toasts for results of actions.
- **Icons:** `lucide-react` only, 2px stroke, and only where they carry meaning. Icon-only buttons need an `aria-label`.

### Motion

150 to 220ms, `cubic-bezier(0.22, 1, 0.36, 1)`. Motion reports state: press, lift, row slide of the arrow, drawer and dialog entrance, answer language crossfade. One authored moment on the home page: the level ladder settles into its tilt. No fade-up on sections, no floating loops. `prefers-reduced-motion` removes movement.

### Focus

`outline: 3px solid var(--focus); outline-offset: 3px` on every interactive element (`--focus` is ink).

### Page strategies

| Page | Strategy |
|---|---|
| Home | Headline and search first, level ladder beside it, then the syllabus: one band per category with every module linked |
| Question bank | Level segmented control over one outlined row list |
| Category | Toned title block with one primary action; modules beside questions |
| Module | Level filter, numbered rows, pagination |
| Question | Persistent module index, reading column, answer sheet with language tabs, previous and next with titles |
| Login | Mint brand panel and a plain form |
| 404 | One tilted card, two ways out |
| Dashboard | Count strip, recent categories, next actions |
| Admin lists | Toolbar, table by default, card view optional, drawer forms, confirm dialog |

## Do's and Don'ts

Do: show real content, give every list loading, empty and error states, set `dir` per content, keep one component per job.

Don't: gradients, glows, blur, glass, stock photos, uniform icon-card grids, nested cards, pill clouds, eyebrow labels, side-stripe borders, dead buttons, invented statistics.

## Implementation map

| Layer | Files |
|---|---|
| Tokens and base | `src/app/globals.css` |
| Shared kit | `src/app/styles/kit.css` |
| Public pages | `src/app/styles/public.css` |
| Dashboard | `src/app/styles/dashboard.css` |
| Fonts | `src/app/fonts.ts` |

Order: documents, tokens and kit, public pages, dashboard, verification.

## Acceptance criteria

The success table in [PRODUCT.md](PRODUCT.md), plus: type check, lint and production build pass or any remaining failure is pre-existing and named; screenshots of every route at desktop and mobile in both themes; keyboard pass through search, filters, dialogs and drawers.
