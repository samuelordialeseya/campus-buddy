# UI Description – Campus Buddy

## Overview
The Campus Buddy application features a **modern, premium visual style** built around **glassmorphism** and **liquid‑glass** effects.  A **subtle, animated background** moves slowly across the viewport, giving the interface a sense of depth and liveliness while keeping the content readable.

---

## Visual Design Principles

### 1. Glassmorphism & Liquid Glass
- **Frosted‑glass panels**: semi‑transparent containers with a backdrop‑blur (`blur(12px)`) and a faint white tint (`rgba(255,255,255,0.15)`).
- **Liquid‑glass accent**: gradient overlays that ripple gently, creating a soft, flowing sheen.
- **Border & shadow**: thin `1px` border in `rgba(255,255,255,0.2)` plus a subtle drop‑shadow (`0 4px 12px rgba(0,0,0,0.15)`).

### 2. Moving Background
- A **full‑screen canvas** (or CSS‑based gradient animation) moves diagonally at ~0.02 px/ms, looping seamlessly.
- The animation is **performance‑friendly**: it uses `will‑change: transform` and runs on the compositor thread.
- The background’s color palette shifts slowly between complementary hues (e.g., teal → indigo) to keep the experience fresh without distracting the user.

---

## Color Palette
| Role | Hex / HSL | Usage |
|------|-----------|-------|
| **Primary** | `hsl(190, 60%, 55%)` (teal) | Call‑to‑action buttons, active navigation items |
| **Accent** | `hsl(260, 55%, 60%)` (indigo) | Hover highlights, secondary icons |
| **Background** | `hsl(210, 10%, 95%)` (light gray) with animated gradient overlay | Page background behind glass panels |
| **Glass Tint** | `rgba(255,255,255,0.15)` | Panel background |
| **Text** | `hsl(210, 15%, 20%)` (dark gray) | Primary copy |
| **Muted Text** | `hsl(210, 10%, 45%)` | Secondary copy |

---

## Typography
- **Font family**: *Inter* (Google Fonts) – weight 400‑600, fallback `system-ui`.
- **Headings**: `font-size` scales from 2.5rem (h1) to 1.25rem (h4) with line‑height `1.2`.
- **Body**: `font-size: 1rem`, `line-height: 1.6`.
- **Buttons**: Upper‑case, `letter-spacing: 0.05em` for a crisp, modern feel.

---

## Core Components
### 1. Header / Navbar
- Transparent glass bar with blurred background.
- Logo on the left, navigation links centered, user avatar on the right.
- Links have an **underline‑slide** animation on hover.

### 2. Hero Section
- Full‑width glass container with a **large headline**, sub‑headline, and a primary CTA button.
- Background shows a **slowly swirling liquid‑glass gradient**.

### 3. Cards / Tiles
- Each card uses the glass panel style with a subtle inner‑shadow.
- Hover state: increase blur (`blur(16px)`) and lift via `transform: translateY(-4px)`.
- Content includes an icon, title, brief description, and a tertiary action link.

### 4. Buttons
- Primary: solid teal background with glass‑border, slight scaling on press.
- Secondary: transparent glass with teal border, background accent on hover.
- All buttons have a **micro‑pulse** effect using `animation: pulse 2s infinite` for visual interest.

### 5. Forms
- Input fields sit inside thin glass containers, with placeholder text in muted gray.
- Focus state adds a teal glow (`box-shadow: 0 0 8px hsl(190, 60%, 55%)`).

---

## Interaction Flow
1. **Page Load** – The moving background starts animating; the first visible panel fades in (`opacity: 0 → 1` over 600 ms).
2. **Navigation** – Clicking a nav link triggers a smooth scroll (`scroll-behavior: smooth`).
3. **Hover** – Glass panels subtly increase blur and lift, providing tactile feedback.
4. **Button Press** – Slight scale‑down (`transform: scale(0.97)`) with a quick rebound, reinforcing the action.
5. **Form Submission** – Shows a glass toast notification with a liquid‑glass ripple effect.

---

## Responsiveness
- **Desktop (≥1024 px)** – Multi‑column layout with wide glass cards.
- **Tablet (768–1023 px)** – Cards collapse to a two‑column grid; navigation collapses into a hamburger menu (glass overlay drawer).
- **Mobile (<768 px)** – Single‑column layout; UI elements expand to full width; background animation remains but reduces complexity to preserve performance.

---

## Accessibility Considerations
- Sufficient contrast between glass text (`hsl(210,15%,20%)`) and its blurred background.
- Motion‑sensitive users can disable the moving background via a **“Reduce Motion”** toggle that switches the background to a static gradient.
- All interactive elements are keyboard‑navigable with clear focus outlines (`outline: 2px solid hsl(190,60%,55%)`).

---

## Summary
The UI of **Campus Buddy** blends cutting‑edge glassmorphism with a gently animated, liquid‑glass background to create a sleek, immersive experience.  By combining modern typography, a harmonious color palette, and subtle micro‑interactions, the design feels both premium and highly usable across devices.

## BlockHub UI Overview
**BlockHub** adopts the same glass‑morphism aesthetic while focusing on a **block‑first** experience for Filipino college students. The layout emphasizes a persistent dark‑navy sidebar that highlights the block name, member count, and core navigation items.

### Navigation & Layout
- **Sidebar (210 px)**: Persistent left navigation with items – Dashboard, Homework, Tasks (My & Class), Announcements, AI Assistant, Settings.
- **Topbar**: Shows page title and block badge.
- **Dashboard**: Two‑column layout – upcoming homework, latest announcements, and quick‑add personal task widget.
- **Homework**: Full‑width list of cards; each card shows subject tag, urgency chip, title, description, poster, and deadline.
- **Tasks**: Tabbed view for personal and shared class tasks; checkboxes toggle completion.
- **Announcements**: Read‑only feed; rep can post items.
- **AI Assistant**: Simple chat UI with quota bar (5 messages/day).

### Color Palette
| Role | Color | Usage |
|---|---|---|
| Sidebar background | `#0F1F3D` | Left nav only |
| Primary action | `#1E3A5F` | Buttons, active states |
| Accent blue | `#3B82F6` | Highlights, quota bars |
| Due today | `#EF4444` | Urgent deadline indicators |
| Due soon | `#F59E0B` | Upcoming deadlines |
| Done / safe | `#10B981` | Completed states |
| Page background | `var(--color-background-tertiary)` | Overall page |
| Card surface | `var(--color-background-primary)` | White‑like cards |

### Typography
- **Block name (sidebar)**: 15 px, weight 500.
- **Page titles (topbar)**: 14 px, weight 500.
- **Section labels**: 11 px, uppercase, tracking.
- **Card body**: 12‑13 px, weight 400.
- **Stat numbers**: 22 px, weight 500.
- **Timestamps**: 11 px, muted.

### Component Highlights
- **Urgency chips**: Red for today, amber for tomorrow, green for this week.
- **Sidebar badges**: Homework count badge, unread announcement dot.
- **Focus outlines**: `outline: 2px solid hsl(190,60%,55%)` for keyboard navigation.
- **Reduce Motion toggle**: Allows users to switch to static gradient background.
- **AI quota bar**: Shows `X of 5 messages used today`.

---

## Implementation Notes
- All interactive elements remain fully accessible via keyboard.
- Glass‑morphism applied to cards and overlay panels using `backdrop-filter: blur(12px)` and semi‑transparent backgrounds.
- The moving liquid‑glass background respects the **Reduce Motion** setting for users with motion sensitivity.
