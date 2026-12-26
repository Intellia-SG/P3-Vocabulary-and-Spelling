# Design System — Intellia Primary 3: Vocabulary & Spelling

This document defines the Phase 1 visual language, semantic CSS tokens, layout shell, and reusable components implemented in [src/styles/design-system.css](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/styles/design-system.css).

## 1. Visual Direction
Bright, calm, editorial storybook EdTech interface designed for 7–9 year old Primary 3 students preparing for Singapore AEIS English exams, while inspiring trust in parents and teachers.
- Light off-white canvas (`#f4f7fb`), crisp white cards (`#ffffff`), controlled subtle shadows.
- **One primary brand color** (Blue) with restrained **warm yellow** accents for encouragement, progress cues, and companion callouts.
- Clean outline SVG icons ([Icons.jsx](file:///c:/Users/DELL/OneDrive/Desktop/p3/src/components/Icons.jsx)) replace emoji clutter in UI chrome.
- Existing anime illustrations and companions (`Pip`, `Leo`, `Mei`) are framed intentionally with zero busy text overlays.

## 2. Color Tokens
| Role | Token | Value | Usage / Contrast Rule |
| --- | --- | --- | --- |
| Brand Primary | `--color-brand-600` | `#2563eb` | Primary CTA buttons, active focus border, primary progress fills (5.17:1 with `#ffffff`) |
| Brand Hover / Text | `--color-brand-700` | `#1d4ed8` | Button hover, active nav text, links, certificate print border |
| Brand Surface | `--color-brand-50` | `#eff6ff` | Active sidebar tab, subtle badge backgrounds |
| Warm Accent | `--color-accent-400` | `#fbbf24` | Brand mark dot, companion border highlight |
| Accent Fill | `--color-accent-100` | `#fef3c7` | Progress pill, Pip greeting panel, audio playing indicator |
| Accent Text | `--color-accent-800` | `#92400e` | Text on yellow/amber surfaces (~6.8:1 AA+; never use white small text on amber) |
| Success | `--color-success-700` / `--color-success-50` | `#15803d` / `#f0fdf4` | Completed missions, practice success |
| Gentle Error / Danger | `--color-danger-700` / `--color-danger-50` | `#be123c` / `#fff1f2` | Reset progress action & danger confirmation |
| Canvas | `--color-bg` | `#f4f7fb` | Flat page background (replaces clipped `background-attachment: fixed` gradient) |
| Card Surface | `--color-surface` | `#ffffff` | Cards, sidebar, modals |
| Ink / Body / Muted | `--color-ink` / `--color-body` / `--color-muted` | `#0f172a` / `#334155` / `#475569` | High-contrast readable text (muted = 7.2:1 on white) |

Legacy `--purple-*` variables in `tokens.css` are bridged to brand blue inside `design-system.css` so Phase 2–4 screens stay visually unified during staged migration.

## 3. Typography
- **Headings (`--font-heading`):** `Nunito` (`700`, `800`, Latin subset only)
- **Body (`--font-body`):** `Andika` (`400`, `700`, Latin subset only — designed for early-reader legibility)
- **Scale:** Hero H1 `clamp(30px, 4vw, 44px)`, Page H1 `clamp(24px, 3vw, 32px)`, Section H2 `clamp(22px, 2.8vw, 28px)`, Card H2 `19px`, Body `15–17px`, Labels `12–13.5px`.

## 4. Spacing, Radius & Elevation
- **Spacing scale:** 4px base (`--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`, `--space-10: 40px`, `--space-12: 48px`).
- **Radii:** `--radius-sm: 10px`, `--radius-md: 14px`, `--radius-lg: 18px`, `--radius-xl: 24px`, `--radius-pill: 999px`.
- **Elevation:** `--shadow-xs` (resting card), `--shadow-sm` (dashboard card), `--shadow-md` (hero illustration).
- **Focus ring:** `--shadow-focus` (`3px #fde68a`, `6px #2563eb`).

## 5. Layout Shell & Breakpoints
- **Desktop (`≥1024px`):** Sticky `248px` left sidebar (`Home`, `Lessons`, `Practice`, `Word Games`, `Assessment`, `Progress`, plus companion/settings footer) + `64px` sticky top bar.
- **Tablet & Mobile (`<1024px`):** Compact `58px` top bar (brand mark, title, sound button, settings button — no horizontal clipping) + fixed `66px` bottom navigation bar (5 tabs: `Home`, `Lessons`, `Practice`, `Games`, `Exam`, ≥48px tall touch targets).
- **Welcome (`#welcome`):** Top-bar-only focused onboarding layout with zero sidebar clutter.
- **Print (`@media print`):** Hides `.ds-sidebar`, `.ds-topbar`, `.ds-mobile-nav`, `.pov-hud`, and `.no-print`, formatting `.certificate-sheet` cleanly with a `#1d4ed8` brand blue double border.

## 6. Reusable UI Components (`src/components/ui/` & `src/components/layout/`)
- `AppShell` — Unified responsive layout shell with desktop sidebar, top bar, and mobile bottom nav.
- `Button` — Variants: `primary`, `outline`, `soft`, `accent`, `danger`, `danger-outline`; sizes: `sm` (40px), `md` (44px), `lg` (52px).
- `Card` — Tones: `default`, `hero`; paddings: `sm`, `md`, `lg`.
- `Badge` — Tones: `brand`, `accent`, `success`.
- `ProgressBar` — Accessible `role="progressbar"` bar in `brand`, `success`, or `accent`.
- `Modal` — Accessible dialog with `Escape` close, backdrop click close, focus trap, and focus restoration.
- `EmptyState` — Icon, heading, description, and optional CTA for real zero-data states.
- `AudioControl` — Accessible narration button synced to single-channel `sound.js` state.
- `ErrorBoundary` — Child-safe crash recovery screen.

## 7. Accessibility & Motion Rules
- Minimum touch targets `40–48px` across primary controls and mobile tabs.
- Keyboard shortcuts in Practice/Assessment ignore `Ctrl`/`Cmd`/`Alt` modifiers.
- Global `@media (prefers-reduced-motion: reduce)` respected.
- No color-only feedback; icons + text reinforce state everywhere.
- Never place destructive actions (`Reset Progress`) beside primary onboarding CTAs — keep inside `SettingsModal` behind `ConfirmModal`.
