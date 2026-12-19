# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Candidates (primary, no account).** .NET developers preparing for a technical interview, from Fresh to Senior. They arrive with limited time, often the night before, on a laptop or a phone. They want to find a topic, read the question, think, then read a clear model answer and move to the next one. They are Arab developers: they read Arabic and keep technical terms and code in English.
- **Content admins (signed in, role `Admin`).** They write and maintain categories, modules, questions (Arabic-only forms; Markdown with code; legacy English retained only in storage) and user accounts. They work in long sessions on desktop and occasionally fix something from a phone.
- **Signed-in users (role `User`).** They can open the dashboard and edit their own profile. Content changes are admin-only (enforced by the API).

### Needs and pain points

| Need | What gets in the way |
|---|---|
| See what there is to study | Topics hidden behind cards that show only some of their modules |
| Jump to the right level | Level filters that are far from the content |
| Read an answer comfortably | Cramped answer boxes, mixed Arabic and English text, weak code blocks |
| Keep their place in a module | No visible "which question am I on" and no clear next step |
| Maintain content quickly | Wide tables that break on small screens, unclear publish state |

## Product Purpose

Interviewify is a structured, browsable bank of .NET Core interview questions with model answers. Success is a candidate going from the home page to a readable answer in two clicks, and an admin publishing a question without fighting the form.

## Positioning

A curated syllabus rather than a feed or a quiz game: **category → module → question → answer**, each question tagged by seniority level, in Arabic, keeping English technical terminology.

## Operating Context

Routes:

| Route | Purpose |
|---|---|
| `/` | All categories and their modules, search, entry by level |
| `/questions` | Question bank across categories, filtered by level, paginated |
| `/category/[id]` | One category: its modules and questions |
| `/subcategory/[id]` | One module: study mode (all questions as expandable chapters, filtered by level) |
| `/question/[id]` | Question and answer, module index, previous and next |
| `/practice` | Timed-free active recall session (reveal, rate, keyboard shortcuts, repeat weak set) |
| `/review` | Browser-local review list of questions rated unsure or missed |
| `/login` | Email and password sign-in |
| `/dashboard` | Counts and recent categories |
| `/dashboard/categories` | Categories and modules CRUD (`/dashboard/subcategories` redirects here) |
| `/dashboard/questions` | Question CRUD, filters, publish or draft |
| `/dashboard/users` | User CRUD, roles, activate or suspend (Admin only) |
| `/dashboard/settings` | Own profile and picture |

Core journeys:

1. **Study a topic:** home → module → question → next question.
2. **Study a level:** home → level → question bank → question.
3. **Search:** home → type a topic → matching category or module.
4. **Publish content:** sign in → Questions → add → write EN/AR answer → preview → publish or keep as draft.
5. **Manage access:** sign in → Users → add, edit role, suspend.

## Capabilities and Constraints

Confirmed features: public browsing without an account; study mode on module pages; active-recall practice sessions (`/practice`) and browser-local review list (`/review`); level tags `Fresh`, `Junior`, `MidLevel`, `Senior` (displayed in Arabic); Markdown answers with fenced code; Arabic titles and answers; original English translations preserved in storage and excluded from API responses; draft or published questions; JWT login with refresh; profile picture upload (2 MB limit); light and dark themes.

Not features (do not show them as if they exist): mock interviews, AI evaluation, roadmaps, server-synced bookmarks or cross-device progress, self sign-up, password reset, notifications, global dashboard search.

Terminology: **Category** (a topic), **Module** (a sub-category), **Question**, **Level**, **Published** / **Draft**.

Technical constraints: Next.js 16 (App Router), React 19, TypeScript, Redux Toolkit with persisted auth, Axios, Tailwind CSS v4, `react-markdown`, `sonner`, `lucide-react`. ASP.NET Core Web API with EF Core and SQL Server. API contracts, authentication and routing stay as they are; strings live in `src/i18n/ar/` (and `API` messages in `Application/Common/Messages.cs`) so English can be added later.

## Localization policy (approved)

Context-aware technical localization: interface copy in Arabic; technology, pattern, concept, category and module names in English; difficulty levels in Arabic; titles and answers as natural Arabic sentences around those terms; code untouched. Glossary and approved rules: `docs/redesign/localization-review.md`.

## Product experience (approved)

Problems, sitemap, Question Bank, journeys and required changes: `docs/redesign/experience-proposal.md`.

## Brand Commitments

- Name: **Interviewify**. Tagline: "Ace your next interview".
- Visual direction: warm cream and ink neo-brutalism (see [DESIGN.md](DESIGN.md)).
- Personality: a sharp study partner. Direct, encouraging, a little playful, never childish, never salesy.

### Content and communication

- Say what a control does: "Start with question 1", "Publish question".
- Errors name the problem and the way out: what failed and a "Try again".
- Empty states say what is missing and what to do next.
- No claims about hiring outcomes or company names. No emoji as decoration.
- Arabic is the only supported language; there is no language switcher. Code, identifiers, URLs and technology names stay left-to-right.

## Evidence on Hand

Seeded content only: six categories, their modules and a set of questions. There are no testimonials, usage statistics, customers or case studies, and none may be invented.

## Product Principles

1. **The question and the answer are the product.** Everything else gets out of their way.
2. **Show the whole syllabus.** People choose better when they can see every topic.
3. **Always offer the next step.** No dead ends and no dead buttons.
4. **Arabic first.** The document is `lang="ar" dir="rtl"`; direction of mixed content is set per piece.
5. **Admin work is work.** Dense, predictable and fast beats decorative.

## Accessibility & Inclusion

WCAG 2.2 AA in both themes: text contrast, visible focus, full keyboard operation, semantic landmarks, labelled controls, 24px minimum targets (44px for primary actions), `prefers-reduced-motion`, no horizontal page scroll from 320px to 1920px, and native RTL with isolated left-to-right runs.

## Redesign objectives and success criteria

| Objective | Measured by |
|---|---|
| Accessible by default | 0 automated axe WCAG 2.x A/AA violations on every route, both themes |
| Works on phones | 0px horizontal page overflow at 320, 390, 768, 1024, 1440, 1920 |
| Faster path to an answer | Every module linked from the home page (2 clicks to an answer) |
| No dead ends | 0 controls that do nothing |
| Nothing lost | All routes and journeys behave as before; API requests unchanged |
| One system | One button, field, dialog, table and empty-state implementation |
