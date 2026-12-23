---
name: "Bharti Crop Science Portal"
description: "Clean, trustworthy enterprise design system for Bharti Crop Science's internal field-and-office operations portal in India."
---

## Overview

Bharti Crop Science Portal is an internal enterprise web application designed for agricultural field staff and office administrators across India. The visual language is clean, grounded, and utilitarian—built for rapid daily use by 50–100 field employees on mobile phones in bright outdoor conditions as well as office administrators analyzing company-wide operations on desktop monitors.

The design style follows a **Corporate / Modern** enterprise aesthetic: crisp white cards resting on a soft neutral-green canvas (`#F5F7F5`), high-contrast typography (`#1F2933`), deep agricultural green (`#1B5E20`) for primary actions and brand authority, and unambiguous semantic status colors for attendance, orders, and collections. Nothing is flashy or decorative; every pixel serves clarity, speed, and data accuracy.

## Colors

The palette anchors on Bharti Crop Science's deep agricultural green (`#1B5E20`) and fresh secondary green (`#4CAF50`), paired with semantic status hues—amber (`#F9A825`) for "Not Marked" and warnings, and red (`#D32F2F`) for "Absent" and errors—set against a calm neutral-tinted off-white background (`#F5F7F5`) and pure white cards (`#FFFFFF`).

- **Primary (`#1B5E20`):** Deep agricultural green used for primary buttons, active navigation states, and brand identity. Paired with crisp white (`#FFFFFF`) text.
- **Secondary (`#4CAF50`):** Fresh green used for secondary highlights, trend accents, and positive indicators. Paired with deep forest (`#002204`) when used as a filled badge or container.
- **Semantic Status:** Success (`#1B5E20` / `#E8F5E9` tint), Warning / Not Marked (`#F9A825` / `#FFEEDD` tint with `#462B00` text), and Error / Absent (`#D32F2F` / `#FFEDEB` tint with `#680008` text).
- **Surfaces & Neutrals:** Page canvas `#F5F7F5`, elevated cards `#FFFFFF`, subtle table/drawer headers `#EDF2ED`, hairline borders `#DCE5D6`, primary text `#1F2933`, and muted metadata text `#555F6B`.

```yaml
colors:
  primary: "#1B5E20"
  on-primary: "#FFFFFF"
  primary-container: "#E8F5E9"
  on-primary-container: "#0C5216"
  secondary: "#4CAF50"
  on-secondary: "#002204"
  secondary-container: "#C8FFC0"
  on-secondary-container: "#002204"
  success: "#1B5E20"
  on-success: "#FFFFFF"
  success-container: "#E8F5E9"
  on-success-container: "#0C5216"
  warning: "#F9A825"
  on-warning: "#2A1800"
  warning-container: "#FFEEDD"
  on-warning-container: "#462B00"
  error: "#D32F2F"
  on-error: "#FFFFFF"
  error-container: "#FFEDEB"
  on-error-container: "#680008"
  surface: "#F5F7F5"
  on-surface: "#1F2933"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#EDF2ED"
  surface-container: "#DCE5D6"
  surface-container-high: "#C8D5C4"
  on-surface-variant: "#555F6B"
  outline: "#717A6D"
  outline-variant: "#DCE5D6"
```

## Typography

All UI copy, KPIs, and data tables use **Inter** for its high legibility at small sizes, clean proportions on mobile screens, and crisp `tabular-nums` alignment for Indian Rupee (`₹`) currency figures. **JetBrains Mono** is reserved for structured identifiers such as Employee IDs (`BCS-014`), Order Numbers (`ORD-2041`), Collection References, and GSTIN codes.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The portal adapts cleanly between field mobile usage and office desktop administration:

- **Desktop Shell (`lg:` 1024px+):** Persistent left sidebar (`240px` wide) with role-appropriate navigation, paired with a sticky `64px` top bar displaying the user's name, role badge, and current business date (`DD MMM YYYY`). Main content sits in a fluid grid with `24px` page padding and `16px`–`24px` card gaps.
- **Mobile Shell (`390px`):** Single-column layout with a compact `56px` top bar (user name, role badge, date) and a fixed `64px` bottom navigation bar for primary employee destinations. All interactive controls—buttons, list rows, table actions, and form inputs—enforce a minimum `44px` tap target height.
- **Spacing Scale:** Built on a strict `4px` / `8px` grid so every padding, gap, and margin aligns cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast and soft ambient shadows** rather than heavy borders:

- Page background is `#F5F7F5` (`bg-surface`), while interactive cards and data tables sit on crisp `#FFFFFF` (`bg-surface-container-lowest`) with a subtle `1px` border (`border-outline-variant`) and a soft diffused shadow (`shadow-sm`).
- Modals, drawers, and dropdowns use elevated white surfaces with medium diffused shadows (`shadow-lg`) and a clean dark scrim (`bg-on-surface/40`).
- No glassmorphism or backdrop blur is used, ensuring fast rendering and high legibility on budget Android phones in the field.

## Shapes

Cards, inputs, and buttons use a consistent **8px (`DEFAULT`)** corner radius for a structured, dependable enterprise feel. Status chips and role badges use pill (`9999px`) or `6px` radii depending on context, while modals and drawers use `12px` (`md`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is brisk and functional—no decorative loops or spring bounces. Interactive button and card state transitions complete in `120ms` (`ease-out`), while drawers and modals enter in `200ms` with a decelerating curve. All animations respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, respectful, and unambiguous. Field staff should immediately understand what action to take and whether it succeeded.
- **Capitalisation:** Sentence case for helper text, empty states, and toast messages; Title Case for navigation items, page titles, and primary button labels (e.g., `Mark Attendance`, `Submit Order`, `Save & Add Another`).
- **Currency & Numbers:** All monetary values use the Indian Rupee symbol (`₹`) with Indian numbering commas (`₹1,25,000`, `₹18,45,600`) and `tabular-nums`. Dates use `DD MMM YYYY` (e.g., `23 Dec 2026`).
- **States:** Every screen supports clear loading skeletons, actionable empty states, green success toasts, and inline red error messages (`Invalid credentials`, `Quantity must be greater than 0`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
