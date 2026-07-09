# UI Description – Campus Buddy (BlockHub)

> **Living document.** Keep this file updated whenever the design changes. This is the design reference for AI assistants — follow it strictly when building new pages or components.

---

## Design Philosophy

**Apple-inspired Glassmorphism & Liquid Glass.**

The UI takes strong cues from Apple's macOS and visionOS aesthetic: frosted glass panels floating over a soft, animated background. Everything feels **airy, modern, and premium**. There is no heavy dark mode, no neon-glowing UI elements, no traditional flat colors. The core feeling is "depth without weight."

---

## Background

- A **full-viewport animated gradient** sits behind the entire shell. Colors shift slowly between soft pastels and warm hues (cream, lavender, sky blue, soft pink) — think iridescence, not flashy neon.
- The user can optionally toggle a **real-time Iridescence canvas** that replaces the static gradient with a fluid, shader-driven liquid light background.
- No dark background. The app lives in the **light spectrum**.

---

## App Shell (`.cb-shell`)

- The entire app is wrapped in a single large **frosted glass card** that floats over the background.
- `background: rgba(255, 255, 255, 0.35–0.45)` — translucent white, not opaque.
- `backdrop-filter: blur(...)` — softly blurs the animated background through the shell.
- `border-radius: 32px` — large rounded corners, Apple-style.
- `border: 1px solid rgba(255, 255, 255, 0.4)` — a thin, bright glass edge.
- Subtle inset box shadows on the inner edges to reinforce the "thick glass" illusion.

---

## Sidebar (`.cb-sidebar`)

- **220px wide**, left-side, persistent.
- Background: `rgba(255, 255, 255, 0.75)` with `backdrop-filter: blur(24px)` — a frosted glass panel within the shell.
- Border: `1px solid rgba(255, 255, 255, 0.6)`.
- `border-radius: 20px`, with a `16px` margin from the shell edge.
- **No dark background.** The sidebar is light/white glass.

### Sidebar internals
- **Header:** App icon (indigo/violet) + Block code (`CS-2103`) + member count in small muted text.
- **Nav items:** Text in `rgba(80, 50, 50, 0.65)` (muted). Active item has an indigo-soft pill background (`rgba(99, 102, 241, 0.2)`) and indigo text (`#6366f1`). Hover: `rgba(0, 0, 0, 0.04)` fill.
- **Footer:** User avatar (DiceBear), display name, role label (in indigo, uppercase, small).

---

## Cards (`.cb-card`)

- Background: `rgba(255, 255, 255, 0.85)` — milky white glass.
- Border: `1px solid rgba(255, 255, 255, 0.8)`.
- `border-radius: 20px`.
- Soft shadow: no dark heavy drop shadows. Use `0 4px 16px rgba(0,0,0,0.06)`.
- **No hover lift.** Cards do not translate on hover. They may subtly brighten (box-shadow gets slightly larger) but there is no `transform: translateY(...)`.
- Content typography is dark on white — very legible.

---

## Buttons

### Primary (`.cb-btn--primary`)
- Gradient: `linear-gradient(135deg, #a855f7, #3b82f6)` — purple to blue.
- White text, slight purple glow in box-shadow.
- On hover: `filter: brightness(1.1)`.
- On press: `transform: scale(0.98)`.

### Secondary (`.cb-btn--secondary`)
- Background: `rgba(255, 255, 255, 0.6)` — frosted glass look.
- Border: `1px solid rgba(0, 0, 0, 0.08)`.
- Dark text (`var(--cb-text)`).
- No colored tint.

### Destructive / Danger (`.cb-btn--danger`)
- Background: `rgba(255, 255, 255, 0.6)` — still glass, not a hard red.
- Text: muted dark red `rgba(185, 28, 28, 0.8)`.
- Border: `1px solid rgba(185, 28, 28, 0.15)` — barely-there red tint on the border.
- On hover: a very light red wash `rgba(220, 38, 38, 0.08)`.
- **Never use a solid red button.** The red is only used as a subtle tint on glass.

---

## Color Palette

| Token | Value | Usage |
|---|---|---|
| **Primary accent** | `#6366f1` (Indigo) | Active nav, primary icons, role labels |
| **Gradient accent** | `#a855f7 → #3b82f6` | Primary buttons only |
| **Text** | `rgba(30, 25, 25, 0.88)` | Body copy |
| **Muted text** | `rgba(80, 50, 50, 0.65)` | Labels, descriptions, placeholders |
| **Heading** | `#1e1b4b` | Page titles, card headings |
| **Glass bg** | `rgba(255, 255, 255, 0.7–0.85)` | Cards, panels |
| **Glass border** | `rgba(255, 255, 255, 0.6)` | Card and panel borders |
| **Lecture accent** | `#6366f1` (Indigo) | Left border on lecture subject cards |
| **Lab accent** | `#10b981` (Emerald) | Left border on lab subject cards |
| **Danger (text)** | `rgba(185, 28, 28, 0.8)` | Delete actions |

---

## Typography

- **Font:** `Geist` (loaded from Google Fonts), fallback `sans-serif`.
- **Headings:** `font-weight: 700–800`, color `#1e1b4b`.
- **Body:** `font-weight: 400`, `font-size: 1rem`.
- **Labels / badges:** `font-size: 0.65–0.75rem`, `font-weight: 600–700`, `letter-spacing: 0.05em`, `text-transform: uppercase`.
- **Page title:** `font-size: 1.35rem`, `font-weight: 700`.

---

## Layout Conventions

- **Page shell** (`.cb-page`): `display: flex; flex-direction: column;` with a standard top bar and a content area below.
- **Topbar** (`.cb-topbar`): `display: flex; justify-content: space-between;` with title + badge on the left, action buttons on the right.
- **Content area** (`.cb-page-content`): `flex: 1; overflow-y: auto; padding: ...`.
- **Grids:** Use `repeat(auto-fill, minmax(Xpx, 1fr))` — always responsive.

---

## Role Badges

| Role | Color |
|---|---|
| Block Rep | Purple: `color: rgba(167, 139, 250, 1)` on `rgba(139, 92, 246, 0.15)` background |
| Officer | Blue: `color: rgba(96, 165, 250, 1)` on `rgba(59, 130, 246, 0.15)` background |
| Member | Neutral: `rgba(255, 255, 255, 0.7)` text on `rgba(255, 255, 255, 0.08)` background |

---

## Interaction Principles

1. **No harsh lifts.** Cards do not pop up on hover.
2. **Subtle light changes only.** Hover brightens the glass (box-shadow softens/expands).
3. **Smooth transitions.** All transitions use `0.2s ease` or `cubic-bezier(0.22, 1, 0.36, 1)`.
4. **Glass on glass.** Forms and overlays are also frosted glass — never opaque white boxes.
5. **No solid colored backgrounds for buttons** except the primary gradient. Everything else uses glass.
6. **Reduce Motion.** Animations can be toggled off; the Iridescence background can be toggled off.
