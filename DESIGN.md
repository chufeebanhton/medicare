---
version: alpha
name: MediCare
description: Calm, trustworthy medical appointment booking UI. Teal brand, clean forms, clear slot states.
colors:
  primary: "#0A7385" # Color/Button/Main
  sidebar: "#0B4A57" # Color/Doctor/Sidebar
  sidebar-text: "#BFE3EA" # Color/Doctor/Text/Menu
  accent: "#12606F" # Color/Doctor
  secondary: "[TBD: Branding/Secondary is #FF9000; secondary button on screen is white with #7A949C border]"
  background: "#F3F8FA" # app-shell fill
  surface: "#FFFFFF" # Colors/Neutral/100
  text-title: "#0F2A33" # Color/Doctor/Text/Title
  text-subtitle: "#4A626B" # Color/Doctor/Text/Subtitle
  placeholder: "#ACB6CF" # Neutral/Icon/Disable
  border: "#D5E4E8" # Color/Doctor/Stroke
  border-control: "#7A949C" # Color/Doctor/LabelStroke
  selected-surface: "#EAF6F8" # selected slot fill
  success: "#10A850" # Status/Success
  warning: "#F8C830" # Status/Warning
  error: "[TBD: Status/Error #FA1024; booked slot #BE0C1B; popup #B3261E]"
  error-surface: "[TBD: booked slot #FED7DA; popup box #FDECEA]"
  disabled: "[TBD: no disabled state read]"
typography:
  fontFamily: "[TBD: body family not read]"
  heading-popup:
    {
      fontFamily: Space Grotesk,
      fontSize: 24px,
      fontWeight: 700,
      lineHeight: auto,
    }
  h1: { fontSize: 48px, lineHeight: 72px }
  h2: { fontSize: 40px, lineHeight: 60px }
  h3: { fontSize: 34px, lineHeight: 51px }
  h4: { fontSize: 28px, lineHeight: 42px }
  h5: { fontSize: 24px, lineHeight: 27px }
  h7: { fontSize: 18px, lineHeight: 18px }
  page-title: { fontSize: 20px, lineHeight: 110% }
  number: { fontSize: 20px, lineHeight: 100% }
  body-16: { fontSize: 16px, lineHeight: 100% }
  body-14: { fontSize: 14px, lineHeight: 110% }
  body-12: { fontSize: 12px }
rounded:
  tag: 6px
  button: "[TBD: variable 10px; buttons on screen 12px]"
  input: "[TBD: variable 10px; inputs on screen 8px]"
  image: 12px
  card: "[TBD: variable 16px; doctor card 12px]"
  section: 24px
  modal: 20px
  slot: 10px
  pill: "[TBD: Radius/full value not read]"
spacing:
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  section: 80px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: 12px # layer value; see rounded.button
    height: 48px # popup uses 52px
    padding: 12px 16px # popup uses 0 28px
  button-secondary:
    backgroundColor: "#FFFFFF"
    border: 1px solid #7A949C
    rounded: 12px
    height: 52px
    padding: 0 28px
  input:
    backgroundColor: "#FFFFFF"
    border: 1px solid #7A949C
    rounded: 8px # see rounded.input
    padding: 16px 8px
    typography: "{typography.body-14}"
  doctor-card:
    backgroundColor: "#FFFFFF"
    border: 1px solid #D5E4E8
    rounded: 12px
    padding: 16px
    gap: 12px
  doctor-card-selected:
    backgroundColor: "#F3F8FA"
    border: 2px solid #12606F
  slot:
    backgroundColor: "#FFFFFF"
    border: "[TBD: available slot border not read]"
    rounded: 10px
    height: 44px
    padding: 16px
  slot-selected:
    backgroundColor: "#EAF6F8"
    border: 2px solid #0A7385
  slot-booked:
    backgroundColor: "#FED7DA"
    border: 2px solid #BE0C1B
    textColor: "#BE0C1B"
  modal:
    backgroundColor: "#FFFFFF"
    maxWidth: 480px
    rounded: 20px
    padding: 32px
    gap: 20px
---

# MediCare DESIGN.md

Source of truth for how the UI looks. Tokens above are normative; prose explains how to apply them. The Figma file "VTC" is the source of truth. Items marked `[TBD]` need the Figma owner (Lộc, UI/UX). Do not invent values for them: ask.
Related: [AGENTS.md](./AGENTS.md), `docs/03_Frontend_Design/Medicare_UI_Selector_Spec_v1.0.docx`.

## Overview

A medical booking app must feel calm and trustworthy, not flashy. Plain language, one primary action per screen, generous spacing. Vietnamese UI text. Four steps: Login, Doctor List, Choose Date/Slot and patient info, Confirmation.

## Colors

- **Primary `#0A7385`**: main buttons, selected slot border.
- **Sidebar `#0B4A57`**: left navigation background.
- Other roles: see tokens above. Secondary, error and disabled-slot roles need confirmation.
- Rule: text on primary must keep contrast of at least 4.5:1 (WCAG AA).

## Typography

Sizes come from Figma text styles. Popup titles use Space Grotesk Bold. [TBD: body font family.] Until then use the system sans-serif stack. Max two font weights.

## Layout

- Fixed two-region layout: left navigation (`aside`) plus main working area (`main`). Desktop frame width 1440px.
- Spacing scale: use only the `spacing` steps.
- Responsive breakpoints and mobile behavior: not specified in Figma.

## Elevation & Depth

Keep flat for Sprint 1: borders over shadows, modal for the confirmation popup only. The popup has a drop shadow [TBD: values not read].

## Shapes

Use the `rounded` tokens. Button, input and card radius need confirmation.

## Components

- **Doctor card** `.doctor-card`, with a select button. The selected state is `.doctor-card--selected` (BEM modifier) or `.doctor-card-selected` (plain name). Use one style per component.
- **Slot button** `.slot` : available vs booked (disabled, visibly different).
- **Form fields**: identifier, password, patient name, patient phone, note (`textarea`), date.
- **Error banner** `#error-banner`: shown for empty required fields, invalid phone, `SLOT_TAKEN`.
- **Confirmation panel**: appointment ID (`APT-xxx`), doctor, hospital, date/time, note.
- Class names: kebab-case (e.g. `patient-card`). BEM (`block__element--modifier`) is allowed but not required. Do not mix both styles inside one component. See `docs/05_Operations/naming-conventions.md`. Stable `data-testid` values are listed in the UI selector spec.

## UI States (required for every screen)

Default · Empty (friendly message when no doctor matches or no free slot) · Validation error · Success.

## Do's and Don'ts

- Do use `textContent` for any user text (names, notes). Don't use `innerHTML` for it.
- Do keep slot booked state obvious without relying on color alone.
- Do reuse tokens; don't hard-code hex values in CSS beyond `:root` variables.
- Don't rename ids or `data-testid` values; don't add pages outside the 4 steps.
- Don't invent brand colors or fonts while `[TBD]` items remain.

## Agent Prompt Guide

- "Build the doctor list screen following DESIGN.md and the selector spec; use primary `#0A7385`; include Default, Empty and Error states."
- "Add a CSS custom property for each token under `:root`, then use only those."
