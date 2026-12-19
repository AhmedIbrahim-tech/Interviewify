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

<!-- impeccable:design-map -->
Name: Interviewify — Ink & Cream
Colors: cream #FFF8F0, band #F6EEE4, sheet #FFFFFF, ink #1A1523, ink-2 #4A4252, ink-3 #655C6C, mint #2EE6A6, sun #FFE566, lime #D6E673, coral #FF6B88, mint-deep #0A6B49, coral-deep #A81F42
Fonts: Bricolage Grotesque (display); Nunito (body)
Type sizes: body 1rem
Spacing: 1 4px, 2 8px, 3 12px, 4 16px, 5 24px, 6 32px, 7 48px, 8 72px
Radius: sm 8px, md 12px, lg 18px, pill 999px
Components (12): Buttons, Fields, Chips, Segmented control, Panel, Table, Dialog, States, Icons, Motion, Focus, Page strategies
Map: src/shared/components/Brand.tsx
Map: src/app/icon.svg
Map: src/shared/utils/bidi.ts
Map: src/app/globals.css
Map: src/app/styles/kit.css
Map: src/app/styles/public.css
Map: src/app/styles/dashboard.css
Map: src/app/fonts.ts
Full: .impeccable/design-full.md (read a section when you need its detail)

## Dark theme (2026-12-19)

Follows the owner's portfolio dark theme. Tokens live in `globals.css` under `.dark`: cream `#141315`, band `#1C1B1E`, sheet `#242226`, ink `#F6EEE8`, ink-2 `#D6CFCB`, ink-3 `#ABA39F`, shadow `#4D4852`, coral `#FF6B88`.
Containers and dividers use `--surface-line` / `--divider` (soft cream, 18%); controls keep the solid cream outline. Buttons take `--btn-*` tokens (3px border, deeper shadow, press into it). Component CSS uses the tokens, not literal colors.
