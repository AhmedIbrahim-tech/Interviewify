# DESIGN.md — "Ink & Cream" design system and redesign plan

**Status:** direction adopted on 2026-12-12. Phase 1 v1 is implemented. The v2 plan (§4) is being executed by a lead plus seven specialised agents, per the owner's multi-agent brief. §6 is the contract every agent follows.
**Reference:** [slopcheck.dev](https://slopcheck.dev): primary visual inspiration and final quality check, never a copy source.

---

## 1. What we took from SlopCheck (and what we did not)

Inspected from its live HTML/CSS on 2026-12-12:

| SlopCheck trait | Observed value | Our take |
|---|---|---|
| Page colour | `#FFF8F0` warm cream | Same family: `--cream #FFF8F0`, plus a deeper `#F6EEE8` band |
| Ink | `#1A1523` violet-black | Adopted as `--ink` for text, borders and shadows |
| Accents | mint `#2EE6A6`, coral `#FF5A7A`, yellow `#FFE566` | Adopted, plus lime `#D6E673` from the brief. Nothing else is added |
| Display type | Fredoka (rounded, bubbly) | **Not copied.** Bricolage Grotesque 800 is just as chunky and expressive but reads as engineered rather than cute |
| Body type | Nunito | Adopted. It is friendly, highly legible and pairs well with Cairo for Arabic |
| Outlines | 3px ink borders, 2px on small parts | Adopted |
| Shadows | Hard, offset, no blur, y slightly larger than x (`4px 5px 0`) | Adopted as a 4-step scale |
| Radii | Large and varied (0.9–2.25rem) | Adopted: 12 / 18 / 26 / 36px plus pill for buttons |
| Texture | Dot grid (`radial-gradient` 1.25px) and SVG grain | Adopted: dots on two sections only, grain on the whole page at low opacity |
| Motion | Press-down buttons, squish, stamp, slight tilts | Adopted: press-down buttons, stamp-in for the hero sticker, small tilt corrections on hover. No floating loops |
| Branding | Nose mascot, "sniff" copy, YIKES/SLOP badges | **Not used.** Our decorative marks are our own: asterisk spark, brace sticker, squiggle underline, half-disc |

## 2. Tokens

### Colour (light)
| Token | Value | Use |
|---|---|---|
| `--cream` | `#FFF8F0` | Page background |
| `--cream-2` | `#F6EEE8` | Alternate band (Experience, About) |
| `--paper` | `#FFFFFF` | Panels and inputs |
| `--ink` | `#1A1523` | Text, borders, hard shadows |
| `--ink-2` | `#4A4252` | Secondary text (≈8:1 on cream) |
| `--ink-3` | `#6B6272` | Tertiary text, meta (≈5.3:1 on cream) |
| `--mint` | `#2EE6A6` | Primary actions and selected states, always with ink text |
| `--sun` | `#FFE566` | Highlights, stickers, Skills band |
| `--lime` | `#D6E673` | Secondary blocks (NASAQ panel, About) |
| `--coral` | `#FF5A7A` | Emphasis blocks and decoration. **Never as text on cream** (fails AA) |
| `--mint-deep` | `#0B7A55` | Mint as *text* on light backgrounds (AA) |
| `--coral-deep` | `#B8264A` | Coral as *text* on light backgrounds (AA) |

### Colour (dark)
Same identity, inverted paper: night ink pages, cream lines.
| Token | Value |
|---|---|
| `--cream` (page) | `#16111C` |
| `--cream-2` (band) | `#1F1827` |
| `--paper` (panel) | `#272030` |
| `--ink` (text and lines) | `#F6EEE8` |
| `--ink-2` / `--ink-3` | `#D3C9CF` / `#A99FA8` |
| `--shadow` | `#5E536A` muted plum hard shadow (pure black disappeared on the night page) |
| Accents | Unchanged hues. Text on accents stays `#1A1523` (`--on-accent`) |
| `--band-sun` | `#231B2D`: the full-width Skills band goes deep plum; accent *objects* stay bright |

**`.light-scope`** re-applies the light tokens inside accent-coloured objects (NASAQ lime panel, Flatron sun strip, series spines, report card, contact block), so they look identical in both themes.

### Type
- **Display:** `Bricolage Grotesque`, weights 700–800, tight tracking (−0.02 to −0.035em), line-height 0.95–1.1.
- **Body:** `Nunito`, 400/600/800, 1.0625rem, line-height 1.65.
- **Arabic:** `Cairo` sits in every stack, so Arabic glyphs fall back to it automatically.
- **Mono:** system `ui-monospace, "Cascadia Code", Menlo, Consolas`, used for code and URLs only, not as decoration.
- **Scale:** hero `clamp(3.4rem, 9vw, 8rem)`, h2 `clamp(2.4rem, 5vw, 4.25rem)`, h3 `clamp(1.5rem, 2.4vw, 2.1rem)`, lead `1.2rem`, small `.875rem`.

### Shape and depth
- Borders: `--bw: 3px` (panels, buttons), `--bw-sm: 2px` (small controls, thumbnails).
- Radii: `--r-sm 12px`, `--r-md 18px`, `--r-lg 26px`, `--r-xl 36px`, `--r-pill 999px` (buttons only, never nav).
- Shadows (hard, no blur): `--sh-1 2px 3px 0`, `--sh-2 4px 5px 0`, `--sh-3 6px 8px 0`, `--sh-4 9px 11px 0`, all in `--shadow`.

### Motion (v2: `foundations/motion.css` + `<RevealObserver/>`)
- **Tokens:** `--dur-micro 140ms`, `--dur-short 240ms`, `--dur-enter 560ms`, `--dur-draw 900ms`, `--dur-page 320ms`, `--stagger 70ms`. Easings: `--ease-out`, `--ease-press`, `--ease-settle` (one soft overshoot, never a bounce loop), `--ease-in-out`.
- **Entrances play once.** Add `data-reveal="rise | tilt | wipe | pop | fade | draw"`. A global IntersectionObserver adds `.is-revealed` once, and stagger comes from `style={{'--i': n}}`. `html.motion-ok` is set before first paint by index.html, so content is never hidden without JS.
- **Choosing the verb:** `rise` for text blocks, `tilt` for physical objects (cards, notes, frames), `wipe` for images and screenshots (RTL-aware), `pop` for small marks and tiles, `draw` for SVG strokes. Every `.doodle` draws itself automatically. Never fade-up everything: at most about a third of a section's elements get an entrance.
- **SVG draw gotcha:** give strokes `pathLength={1}`. Revealed-state selectors must target `path`, not `[pathLength]`: Chrome skips descendant invalidation for that camelCase attribute.
- **Tactile hover:** buttons move `translate(2px, 2px)` while the shadow shrinks. Panels straighten a −1° tilt and grow one shadow step. Link arrows nudge 3px (`.u-arrow-nudge`).
- **Routes:** `<RouteTransition>` plays `route-enter` (opacity + 8px, 320ms) once per pathname. Query and hash changes don't replay it.
- **Never:** continuous floating, parallax, repeated bounces, animating layout properties (width/height/top/left/margin), or delaying hero text by more than 300ms.
- **`prefers-reduced-motion: reduce`:** everything is visible and static, and strokes are fully drawn.

### Focus
`outline: 3px dashed var(--ink); outline-offset: 4px` on every interactive element. The dashed outline sets focus apart from the solid outlines used everywhere else, and it is ≥3:1 in both themes.

## 3. Composition rules
1. **No two adjacent sections share a layout.** Alternate split, reversed split, full-bleed band, editorial list and colour block.
2. **Colour blocks have a job.** Yellow = Skills band. Lime = NASAQ panel and About report card. Mint = Contact finale. Coral = small, loud decoration only.
3. **Hard shadow = interactive or primary.** Static content panels get a border only, or the smallest shadow.
4. **Tilts are rare** (≤2°) and mark "objects": the portrait, stickers and article covers. Never text blocks.
5. **Pills are for buttons.** Tech lists are typographic (comma or bullet runs), not pill clouds.
6. **Icons only when they carry meaning** (external link, GitHub, download). No icon on every nav item or list row.
7. **Texture:** grain across the page at 5–7% opacity. Dot grid only behind the hero and the contact block.

## 4. Whole-site refinement plan (v2, 2026-12-12, in execution)

Phase 1 v1 is complete: foundations, header, Home, then scroll navigation and the name change. This plan covers the owner's refinement brief, the blog brief and everything still in the legacy design. About 14k lines of legacy CSS remain: BlogSeries 2.8k, BlogDetails 2.7k, Blog 1.8k, NASAQ 1.2k, Projects 1k, ProjectDetails 1k, Contact 0.6k.

### Audit findings
- **Legacy look on every route except Home:** green/teal accents, `// 02` mono eyebrows, glassy panels (21 `backdrop-filter`), hundreds of hard-coded hex colours and roughly 300 `[data-theme]` overrides. Those pages only inherit the new palette through the variable bridge.
- **Blog post page:** the Arabic body is right-aligned, but the header and metadata mix directions. Covers are full-width and dominate the page. Callouts and the TOC are generic.
- **Projects:** stacked identical "Flagship Architecture" cards. Pill tech lists, traffic-light browser dots.
- **Home v1 feedback:** content sits in a 1280px wrap that leaves wide margins on large screens. Too many wavy dividers and squiggle underlines. The mint marker under skills reads like links. The dark mode is too purple.
- **Experience copy:** dates give 4 years 8 months (Apr 2022 to Dec 2026). See open decision D1.

### Phase A: foundations and navigation
- **Tokens v2:**
  - Wider canvas: `--wrap` 1440px, with a "bleed" layout utility for full-width bands.
  - Type steps up for body text (1.125rem) and small text (min 0.875rem).
  - Neutral-warm dark palette instead of plum: page `#141315`, band `#1C1B1E`, panel `#232226`, shadow `#4A464F`.
- **Decoration budget:** at most one wave edge site-wide (Skills top). Squiggle only in hero/section titles, at most 2 per page. Marker highlight at most 1 per section.
- **Header v2:**
  - Taller bar (84px), larger links.
  - Articles panel opens on click with arrow-key support.
  - Theme switch as a two-state sun/moon segmented control.
  - Mobile sheet with grouped sections and the dock socials.
- **Floating dock (restored):** all original destinations: Home, Résumé, Experience, Skills, About/Education, Projects, Articles, Contact, GitHub, LinkedIn, WhatsApp.
  - Desktop: vertical dock on the left edge, ink outline, sticker icons, tooltips on the right. Active section tracked with IntersectionObserver.
  - Mobile: a bottom bar with 5 primary items + a "More" popover for the rest. It sets `--dock-clearance` so scroll-nav sits above it, and pages get bottom padding.
- **Shared primitives:** Button, Tag, Callout, Tooltip, Modal shell, Empty state, Skeleton/Loading, Pagination, Breadcrumb, all in `foundations/` + `shared/components/ui/`.

### Phase B: Home refinements
- **Hero:** wider two-column grid at 1440px. Portrait column fixed at 440px, copy column fluid. Name and title tightened. Experience copy per D1.
- **Daily stack:** an integrated "stack rail" under the hero CTAs. Official logos (from the existing `@thesvg/react` and `react-icons/si` packages, no new dependency) inside 56px ink-outlined tiles. The name is always visible, and hover lifts the tile and shows a one-line role ("ORM · data access").
- **Selected work:** bigger screenshots (60/40 split), consistent caption bar, aligned baselines.
- **Skills:**
  - No underlines. Level shown with a small filled/half/outline dot plus text weight.
  - Categories become an asymmetric masonry of 5 "tool trays", each with its own heading, short description, and logos for the core items.
  - The filter stays (tablist).
- **Experience:**
  - Reverse chronological, with HUED (current) first and selected by default.
  - Presented as a narrative "role story": headline role + summary, then "What I built" (numbered) and a "Stack" line.
  - Less chrome: no stepper counter, smaller tickets.
- **Articles, About, Contact:** spacing and typography pass. About gets a single supporting visual (report card), no tenet chips. Contact checked at 320–1920px.

### Phase C: Projects
- **`/projects`:**
  - Hero with a project count and a filter bar (segmented control + stack dropdown).
  - Flagship trio shown in the varied Home compositions.
  - The "archive" becomes an editorial index: rows with thumbnail, name, one-liner, stack and year, with an expandable preview on hover/focus.
- **`/projects/:id`, case study template:**
  - Title block + meta strip (role, status, stack).
  - Screenshot gallery as a framed carousel with thumbnails and a lightbox.
  - Sticky side index.
  - Problem / Approach / Architecture / Challenges / Current state as numbered chapters.
  - Prev/next project.
- **NASAQ case study:** same template. Architecture diagrams and workflow redrawn with ink lines, accent fills and labels that work in RTL and LTR.

### Phase D: Blog, articles, series (owner's blog brief, a new design rather than a restyle)
- **`/blog`, "The Notebook" publication front:**
  - Masthead: title, issue-style count, search field.
  - Lead story (large cover, title in display type).
  - "Fresh ink" column of 3 latest.
  - Topic shelves (horizontal rows per category with varying item sizes).
  - Series rail, full archive list with filters + pagination.
  - Empty, no-results and loading skeleton states.
- **`/blog/:slug`, reading layout:**
  - Header: series breadcrumb, title, deck, author, date, read time. Cover as a framed figure below the header, not full-bleed.
  - Reading column at 68ch (Arabic body 1.125rem / 1.95 line-height in Cairo; English 1.125rem / 1.75 in Nunito).
  - Sticky TOC with active-section tracking and a top reading-progress bar.
  - Code blocks: always LTR, ink panel with a language tab, a copy button and Prism tokens mapped to the palette, with a light and a dark theme.
  - Inline code chips.
  - Tables with horizontal scroll inside a framed container.
  - Blockquote and the four callout types (info / tip / warning / important), each with an icon + accent.
  - Figures with captions.
  - Prev/next in series, related articles, share panel, back-to-blog.
  - Direction: `dir` comes from the article language (existing `rtl` util). Mixed terms are isolated with `<bdi>`/`unicode-bidi: isolate`; the UI chrome follows the article direction.
- **`/blog/series`:** roadmap cards per series with progress (published/total), level, track count. Collections show child tracks.
- **`/blog/series/:slug`:** a syllabus, numbered lessons with status, an estimated total time, and a "start / continue" action. Lessons link to the article with series prev/next.
- **Testing:** a short and a long article, Arabic and English, posts with code, tables, images and diagrams. Every series type.

### Phase E: Contact and remaining pages
- **`/contact`:** a two-column page: a mint intro block with channels, and the form panel.
- **Form, modal and states:** fields with 3px outlines, inline validation with icons + text, success and error states. The contact modal and share modal use the new Modal shell. EmailJS logic stays untouched.
- **Utility pages:** 404, Offline, Coming soon, Loading. Each gets a playful composition from our own marks (no copied illustrations).
- **Clean-up:**
  - Footer for non-Home pages (sign-off strip).
  - Scrollbars, empty states and tooltips everywhere.
  - Remove the legacy variable bridge and dead CSS.

### Phase F: Verification
- **Screenshots:** full-page desktop (1440), tablet (834) and mobile (390), light and dark, for every route: Home, Projects, 2 project details, NASAQ, Blog, an English and an Arabic post, series list, series detail, contact, 404, offline, coming soon.
- **Checks:** horizontal overflow, keyboard path, contrast script, reduced motion.
- **Tooling:** `tsc --noEmit` and eslint, plus an Impeccable audit if the skill is reinstalled (see D2). No production build.
- **Deliverable:** a written change log (files, decisions, known issues).

### Open decisions
- **D1 Experience length:** RESOLVED by the owner: "5 Years of Software Engineering Experience" everywhere. The résumé PDF still says 4+ and is not edited.
- **D2 Impeccable:** RESOLVED. The official skill (v4.13.8, from github.com/pbakaus/impeccable) is now installed in `.claude/skills/impeccable`, and `scripts/impeccable context` loads this project's PRODUCT.md and DESIGN.md. Agents use `craft-floor.md` before editing and `polish.md`/`audit.md` to finish. The manual checklist in §5 stays as a fallback.
- **D3 Name:** the full name became "Ahmed Eprahim Ahmed" (meta author, profile data). `AhmedIbrahim.com` (brand domain) and the GitHub handle were left as-is because they are URLs or identities.
- **D4 Checkpoints:** RESOLVED by the multi-agent brief: run straight through, followed by integration and an independent QA pass.
- **Already done by the lead before Phase 2:** "ae." signature logo (header, mobile sheet, sign-off, favicon set), the "5 Years" hand-drawn annotation, neutral-warm dark palette, `--wrap` 1440px, body 1.125rem, the `ui-kit.css` shared kit, and the motion system.

## 5. Evaluation checklist (run at the end of every phase)

**Phase 1 result (2026-12-12):** every item below passes for Home and the shared chrome. Text contrast was computed for every token pair: the lowest is 5.07:1 (ink-3 on cream-2 and mint-deep on cream). Full-page screenshots are in `docs/redesign/screenshots/round-1/`; interaction states (Articles panel, mobile sheet, keyboard focus) are in `round-1/states/`. Horizontal overflow is 0px at 1440 and 390. SlopCheck's own score still needs a public URL: run it after deploying a preview.
SlopCheck's published tells and how we avoid them:
- [ ] **Inter / purple glow:** Inter removed, no blurred glows, no violet-cyan gradients.
- [ ] **Generic hero mush:** a specific person, a real portrait, real lead copy, no floating badges or fake stats.
- [ ] **Card grid overload:** no section uses a repeated uniform card grid. Compositions vary.
- [ ] **Pill salad nav:** text navigation, pills reserved for actions.
- [ ] **Same SaaS template:** cream/ink brutalism, our own decorative marks, editorial rhythm.

SlopCheck's effect guidance:
- [ ] No fade-up on everything. Motion is typographic or tactile.
- [ ] Grain on large flat fields.
- [ ] Interaction effects only where they matter.

Impeccable-style manual checklist (used while the skill is missing):
- [ ] One clear focal point per view. Hierarchy is readable at a squint.
- [ ] Spacing comes from a rhythm (tokens), not ad-hoc pixels. Related items sit closer than unrelated ones.
- [ ] Type uses the scale tokens only. Line length is 45–75ch for reading.
- [ ] Every interactive element has hover, focus-visible, active and disabled states. Every async view has loading, empty and error states.
- [ ] Decoration is purposeful: doodles point at something, colour blocks have a job (§3).
- [ ] Nothing looks like a default template: no uniform card grids, pill salads or generic gradients.
- [ ] Copy is specific and true (PRODUCT.md), with no filler.

Quality gates:
- [ ] AA contrast in both themes (checked numerically).
- [ ] Keyboard path through header, disclosure, tabs, modal.
- [ ] No horizontal overflow at 320, 375, 768, 1024, 1440 and 1920px.
- [ ] Reduced-motion is static.
- [ ] Full-page screenshots: desktop and mobile × light and dark.

## 6. Multi-agent contract (Phase 2 to 4)

### File ownership (exclusive: only the owner edits)
| Owner | Files |
|---|---|
| **Lead** | `src/assets/styles/foundations/*` (tokens, primitives, ui-kit, motion, doodles), `src/assets/styles/index.css`, `App.css`, `index.html`, `public/*`, `src/shared/components/{index.ts,brand/,motion/,decor/}`, `src/data/**` (content is read-only for everyone), `DESIGN.md`, `PRODUCT.md` |
| **A1 Home** | `src/pages/Home.tsx`, `pages/Home.css`, `src/modules/{profile,skills,experience,education}/**`, `modules/projects/components/FeaturedProjectsSection.tsx`, `modules/blog/components/FeaturedArticlesSection.tsx`, `features/{Hero,Skills,Experience,Education,FeaturedProjectsSection,FeaturedArticlesSection}.css` |
| **A2 Projects** | `src/pages/{ProjectsPage,ProjectDetailsPage}.tsx`, `pages/{ProjectsPage,ProjectDetailsPage,NasaqCaseStudy}.css`, `features/projects/**`, `src/modules/projects/**` except `FeaturedProjectsSection.tsx` |
| **A3 Blog listing** | `src/pages/BlogPage.tsx`, `pages/BlogPage.css`, `components/Blog.css`, `modules/blog/components/{BlogCard,BlogFilters,BlogList,BlogPagination,FeaturedBlogCard}.tsx`, `modules/blog/hooks/{useBlogFilter,useBlogPosts}.ts`, `modules/blog/utils/pagination.ts` |
| **A4 Blog details + series** | `src/pages/{BlogDetailsPage,BlogSeriesPage,BlogSeriesDetailPage}.tsx`, `pages/{BlogDetailsPage,BlogSeries}.css`, `modules/blog/components/{ArticleHeader,ArticleReader,CodeBlock,TableOfContents,BlogSeriesList,BlogSeriesDetail,BlogSeriesCollectionDetail,BlogSeriesDiscovery}.tsx`, `modules/blog/utils/{markdownParser.tsx,tocExtractor,readingTime,slugify,blogFormatters}.ts`, `modules/blog/hooks/useBlogPost.ts`, `modules/blog/services/**`, `shared/components/feedback/ShareModal.tsx`, `components/ShareModal.css`, `shared/utils/rtl.ts` |
| **A5 Contact** | `src/pages/ContactPage.tsx`, `pages/ContactPage.css`, `src/modules/contact/**` (EmailJS sending logic in `services/emailService.ts` must keep working unchanged), `components/{Contact,ContactModal}.css`, `features/ClosingCTASection.css` |
| **A6 Navigation** | `src/layouts/**` (Header, Footer, FooterIcons), `layouts/{Header,Footer}.css`, `src/shared/components/navigation/**`, new `FloatingDock.tsx` + `features/FloatingDock.css`, `features/ScrollNavigation.css`, `ThemeToggle.tsx` + `components/ThemeToggle.css`, `src/shared/{hooks/useTheme.ts,providers/ThemeProvider.tsx}`, `src/App.tsx` (layout wiring only: keep the skip link, `RevealObserver`, `RouteTransition`, `ScrollToTop`, routes) |
| **A7 Remaining** | `src/pages/{NotFound,OfflinePage,ComingSoon}.tsx` + their CSS, `shared/components/layout/**` (PageShell, EditorialPageHeader) + CSS, `shared/components/feedback/Loading.tsx` + `shared/Loading.css`, `shared/components/{SectionDivider,ScrollDownIndicator,FeaturedStarBadge}.tsx` + CSS, `shared/components/icons/**` |

Anything else (a shared util, a type file) is read-only. Ask the lead in your final report instead of editing it. Import shared components by direct path (`@/shared/components/brand`), never by adding to barrels you don't own.

### Shared kit (use it, don't re-invent it)
`foundations/primitives.css`: `.wrap`, `.btn` (+ `--mint/--sun/--ink/--sm/--lg`), `.text-link`, `.sec-head/.sec-title/.sec-index/.sec-lead`, `.hl`, `.squiggle`, `.sticker`, `.panel`, `.segmented`, `.light-scope`, `.dots`.
`foundations/ui-kit.css`: `.eyebrow`, `.page-head/.page-title/.page-lead/.page-head-actions`, `.tag(--mint/--sun/--lime/--coral)`, `.tech-run`, `.meta-row`, `.callout(--info/--tip/--warning/--important)` with `.callout-icon/-title/-body`, `.frame`, `.field/.field-label/.field-input/.field-hint/.field-error`, `.empty-state`, `.skeleton`, `.breadcrumb`, `.pager/.pager-btn`, `.modal-backdrop/.modal-dialog/.modal-close`, `.prose`.
Components: `SignatureLogo` (brand), `DoodleArrow/DoodleNote/DoodleCircle/DoodleScribble` (decor), `Spark/WaveEdge` (Marks).
Icons: `react-icons` (hi2, si, fa) and `@thesvg/react`, both already installed. **No new dependencies.**

### Motion map (each area moves in its own way)
| Area | Motion |
|---|---|
| Hero | Staggered `rise` for hello, name lines, title and lead (each delay ≤300ms). `.hl` marker wipes in. Portrait `tilt`. Note (done). Daily-stack tiles `pop` with `--i` |
| Selected work / Projects | Screenshots `wipe`. Cards straighten their tilt on hover. Index rows `rise` (stagger ≤6). Gallery crossfades and slides between shots, lightbox scales from its thumbnail |
| Skills | Tool trays `rise` staggered. Level dots `pop` |
| Experience | Panel crossfades plus a 12px slide between positions (240ms). The active ticket indicator slides |
| Blog listing | Masthead `rise`. Lead cover `wipe`. Cards lift one shadow step on hover and the title underline grows. Shelves `rise` |
| Blog details / series | Header `rise` once. Top reading-progress bar (transform `scaleX`, rAF). TOC active marker slides. Code copy button gives a check-mark feedback. Series progress bars fill once revealed |
| Contact | Fields: shadow and mint ring on focus. Invalid: one 160ms nudge plus a message, no shake loop. Submit: press, spinner, success check `draw`. Modal: backdrop fade plus dialog `modal-in` |
| Nav / dock | Active indicator slides (transform). Tooltips fade and move 4px. Articles dropdown scales from its origin, 160ms. Theme icon rotates on toggle |
| Utility pages | One playful entrance per page (e.g. a 404 numeral `tilt` + doodle `draw`) |

### Working rules for every agent
1. Read `DESIGN.md` (all of it) and `PRODUCT.md` first. Keep the Ink & Cream identity. Don't introduce a new direction.
2. Preserve all content, routes, data, integrations and behaviour. Don't invent facts. No availability messaging. No news ticker.
3. WCAG AA contrast in both themes, keyboard support, visible focus, `prefers-reduced-motion`, and no horizontal overflow from 320 to 1920px.
4. The dev server is already running at `http://localhost:4000` (the owner's process). **Never stop or restart it.** Never run `npm run build`. Never stage, commit or push.
5. Visual verification is mandatory. Use headless Chrome through CDP with **your own port** (A1 9411, A2 9412, A3 9413, A4 9414, A5 9415, A6 9416, A7 9417, QA 9420). Copy the scripts in the scratchpad `tools/` folder (`shoot.mjs` full-page, `interact.mjs` states) and change the port. Save to `docs/redesign/screenshots/round-2/<area>/`. Capture 1440, 834 and 390 widths, light and dark.
6. Check with `npx tsc -p tsconfig.app.json --noEmit` and `npx eslint <your files>`. Fix only errors in your own files. Lint errors that predate the redesign (ThemeProvider, ArticleReader, ContactModalContext) belong to their owners.
7. Some files are CRLF: preserve line endings.
8. Final report: files changed, what was improved, screenshots path, checks run with results, known issues, and anything you need from the lead.

## 7. Progress log

| Date | Status |
|---|---|
| 2026-12-12 | **Lead (Phase 1) done:** ae. signature logo and favicon set; "5 Years" hand-drawn annotation; neutral-warm dark palette; 1440px canvas; `ui-kit.css`; motion system (`motion.css`, `RevealObserver`, `RouteTransition`, draw-once doodles); §6 contract. |
| 2026-12-12 | **Phase 2 interrupted:** all seven agents hit the usage limit. A1, A5, A6 and A7 had partial edits; A2, A3 and A4 had barely started writing. |
| 2026-12-13 | **Phase 2 resumed:** the Impeccable skill is installed and the seven agents continue from their saved state (no restarts). |

**Remaining after Phase 2:**
- Phase 3, lead integration: duplicate styles, legacy patterns (A7's list) and retiring the legacy variable bridge in `index.css`.
- Phase 4, independent QA: every route at 1440/834/390 in light and dark, RTL, a11y, motion, `tsc` and eslint, plus Impeccable audit and critique.
- Final change log.
