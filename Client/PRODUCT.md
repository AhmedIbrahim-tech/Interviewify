# PRODUCT.md — Ahmed Eprahim Portfolio

## What this is
A personal portfolio and technical-writing site for Ahmed Eprahim, a software engineer working across .NET/C# backends and React/Angular frontends. It shows production work (Sanad Sales, NASAQ, Flatron and other projects), career history, skills, and 60+ long-form engineering articles organised into learning series.

## Who it is for
1. **Hiring managers and technical recruiters.** They have 30–90 seconds. They need: who he is, what he builds, proof (real systems and screenshots), and how to reach him.
2. **Engineering leads and peers** evaluating depth. They read case studies (NASAQ, Sanad), the architecture sections and the articles.
3. **Learners** arriving from search or social posts who read the articles and series.

## What it must do
- Make the person memorable. Most portfolios look like the same template. This one must look designed by a human with taste.
- Put real work first: screenshots, problems, engineering approach, role.
- Make contact effortless: contact modal, copy email, résumé PDF, LinkedIn/GitHub/WhatsApp.
- Read comfortably for long articles, in light and dark, LTR and Arabic RTL.

## Design direction (since 2026-12-12)
A refined **neo-brutalist** identity using [SlopCheck](https://slopcheck.dev) as the primary visual reference: warm cream paper, dark ink outlines, hard offset shadows, mint/yellow/lime/coral colour blocks, chunky expressive display type and friendly rounded body type. Bold but professional, playful but not childish. Full system in [DESIGN.md](DESIGN.md).

All earlier directions are retired: Midnight Ink (navy + electric blue + amber), Redline (graphite + red), and the earlier earth/plum/SaaS palettes.

## Content rules
- Never invent experience, metrics, clients or achievements. Use only what is in `src/data/`.
- Do not advertise employment availability (no "open to work", "available", pulse dots).
- No news ticker. No emoji used as decoration.
- The hero title is "Senior Software Engineer". The tech focus is .NET, React and Angular.

## Technical constraints
- React 19 + Vite + TypeScript + plain CSS (no Tailwind, no CSS-in-JS). React Router 7.
- No new npm dependencies for styling or motion. Google Fonts only for type.
- Theme switching via `data-theme` on `<html>` (`light` | `dark`), persisted in `localStorage`.
- `prefers-reduced-motion` is always respected.
- WCAG 2.2 AA: contrast, visible focus, keyboard operation, semantic landmarks, 44px touch targets.
