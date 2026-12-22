---
name: GAP VoicePilot Design System
description: High-contrast editorial operating-room design system for GAP VoicePilot realtime AI phone agent platform.
colors:
  primary: "#000000"
  neutral-bg: "#ffffff"
  surface-soft: "#f8f9fa"
  block-lime: "#d8f5a2"
  block-lilac: "#eebefa"
  block-mint: "#b2f2bb"
  block-coral: "#ffc9c9"
  block-navy: "#0c192c"
typography:
  display:
    fontFamily: "var(--font-space-grotesk), Inter, sans-serif"
    fontSize: "clamp(2.75rem, 6.5vw, 5.5rem)"
    fontWeight: 340
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "12px"
  md: "18px"
  lg: "24px"
  xl: "28px"
  pill: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "#000000"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "12px 28px"
---

# Design System: GAP VoicePilot

## Overview

**Creative North Star: "The Editorial Voice Console"**

GAP VoicePilot uses a high-contrast operating-room layout that turns complex real-time voice streaming, regional phone call routing, and telemetry into clean visual artifacts. Built on a stark white canvas (`#ffffff`), strong dark typography, rounded pill controls, and vibrant pastel poster block accents (`#d8f5a2`, `#eebefa`, `#b2f2bb`, `#ffc9c9`, `#0c192c`), the interface conveys speed, transparency, and operational authority.

**Key Characteristics:**
- Stark white canvas with deep black ink typography and pill controls.
- Full-bleed pastel poster block surfaces for core feature groups.
- Animated live audio stream visualizer and real-time turn-taking badges.
- Strict typography hierarchy with generous spatial rhythm.

## Colors

The color system uses a high-contrast base grounded by stark white and deep black, with high-saturation pastel block accents to demarcate functional surfaces.

### Primary
- **Deep Black Ink** (`#000000`): Primary headings, buttons, pill borders, and high-emphasis surface blocks.

### Neutral
- **Stark White Canvas** (`#ffffff`): Page backdrop, card surfaces, and interior containers.
- **Soft Slate Neutral** (`#f8f9fa`): Secondary section backgrounds and input fill.
- **Hairline Border** (`rgba(0,0,0,0.08)`): Subtle section dividers and container framing.

### Functional Accent Poster Blocks
- **Block Lime** (`#d8f5a2`): Realtime audio streaming, active call states, key call-to-action blocks.
- **Block Lilac** (`#eebefa`): Regional language engine, voice accent customization, Hinglish speech models.
- **Block Mint** (`#b2f2bb`): Telephony infrastructure, SIP trunking, business number routing.
- **Block Coral** (`#ffc9c9`): Developer surface, API webhooks, urgent call handoffs.
- **Block Navy** (`#0c192c`): Realtime analytics console, dark theme code snippet surfaces.

## Typography

**Display Font:** Space Grotesk / System Display
**Body Font:** Inter / System Sans
**Label / Mono Font:** JetBrains Mono / System Monospace

### Hierarchy
- **Display** (340 weight, clamp 2.75rem - 5.5rem, 0.94 line-height, -0.035em tracking): Primary hero headlines.
- **Headline** (340 weight, 2.25rem - 3.75rem, 1.04 line-height, -0.03em tracking): Section titles.
- **Title** (600 weight, 1.25rem - 1.5rem, 1.2 line-height, -0.015em tracking): Card & feature headings.
- **Body** (300-400 weight, 0.875rem - 1.125rem, 1.6 line-height): Descriptions and copy.
- **Label / Mono** (600 weight, 0.75rem, tracking 0.18em uppercase): Badges, telemetry keys, and code labels.

## Layout

- **Container Width:** Max 1340px for broad content sections; 1080px for floating header navbar.
- **Section Spacing:** Generous 96px (py-24) vertical padding for distinct visual separation.
- **Card Padding:** 28px - 48px rounded block containers.

## Elevation & Depth

Surfaces rely primarily on clean 1px hairline borders (`border border-black/10`) and smooth backdrop blur filters (`backdrop-blur-2xl`) rather than heavy drop shadows. High-elevation overlays (floating navbar, auth dropdowns) use soft ambient shadows (`0 10px 35px rgba(0,0,0,0.06)`).

## Shapes

- **Header / Controls:** Full pill radius (`rounded-full` / `rounded-pill`).
- **Cards & Poster Blocks:** Generous curved corners (`rounded-[24px]` - `rounded-[32px]`).
- **Badges:** Pill caps with monospace tracking.

## Components

### Floating Navbar
- Floating pill header with white glassmorphic backdrop (`bg-white/75 backdrop-blur-2xl`), subtle border, and brand logo.

### Action Buttons
- **Primary:** Full black background (`bg-black text-white`), pill rounded, bold font with subtle hover scale.
- **Secondary / Outline:** White pill with crisp black border (`border border-black/15 text-black hover:bg-surface-soft`).

### Interactive Call Console
- Dark block container (`bg-black text-white rounded-[28px]`) with animated waveform indicator, live streaming transcript feed, and latency benchmarks.

## Do's and Don'ts

### Do:
- **Do** use full-bleed pastel block backgrounds (`bg-block-lime`, `bg-block-lilac`, etc.) to group capabilities into legible visual areas.
- **Do** keep headings light-to-normal weight (`font-[340]`) for an editorial, non-cluttered display.
- **Do** preserve 24px - 32px rounded corners on all major cards.

### Don't:
- **Don't** use generic gradient text or neon glows.
- **Don't** add eyebrows or kickers above main display headings.
- **Don't** mix unstyled browser controls; every input and button must use the pill/rounded design system.

## Sidebar (dashboard scope)

This scoped system describes the implemented dashboard navigation in `components/ui/sidebar.tsx` and `components/sidebar/`. It takes precedence for the sidebar only; the marketing system above remains unchanged. The sidebar supports operators moving between assistants, campaigns, calls, and account administration with quiet, compact navigation.

### Colors

A warm neutral surface (`#f7f7f5`) and neutral gray divider separate the sidebar from the workspace. Selected rows are white with near-black text; ordinary labels and icons use muted neutral gray. Hover adds a faint black tint. Navigation has no colored active stripe, decorative gradient, animated status dot, or LIVE badge. The account menu uses neutral icons and a red sign-out action.

### Typography

Navigation labels use inherited sans-serif type at 13px with 20px line height; selected labels are semibold. Group headings are sentence case, 11px, medium weight. Billing metadata and the account name are 12px; account email is 11px and remaining navigation badges are 10px. The billing balance uses 20px semibold tabular numerals. Branding pairs a 14px bold GAP label with a 12px VoicePilot subtitle.

### Layout

Desktop navigation is fixed to the left edge, 260px expanded or 64px collapsed. Expansion is an explicit button action. The header is 76px tall, navigation scrolls independently, and billing/account controls sit beneath it. Groups use 20px separation, 12px horizontal inset, and rows at least 40px tall. Groups are Workspace, Engagement, Insights, Manage, and Administration; empty groups disappear, permissions filter links, and unmatched registry entries appear under More.

Below the medium breakpoint, navigation becomes a 280px drawer capped at 90vw with a dimmed backdrop and explicit close button. Escape and backdrop interaction dismiss it; keyboard focus stays within the open drawer and returns on close. Desktop width changes take 200ms and are disabled under reduced-motion preferences.

### Elevation & Depth

Selected rows use a fine black ring at 6% opacity and a small shadow (`0 1px 3px rgba(0,0,0,0.08)`). Billing uses a plain border. The mobile drawer and account dropdown carry overlay shadows. Visible keyboard focus uses a neutral two-pixel ring.

### Shapes

Navigation and icon controls use modest rounded corners. The white billing panel has slightly larger rounded corners; the account avatar is circular. These compact shapes are scoped exceptions to the marketing pill and large-card treatment.

### Components

- **Header:** Existing logo, two-line product name, and labeled collapse control. The collapsed rail shows an expand control.
- **Navigation:** Consistent 18px line icons with 1.7 stroke width; collapsed rows retain accessible names and native title tooltips. Current routes expose `aria-current="page"`; nested routes select their parent destination.
- **Billing:** Plain linked plan and calling-minute summary, hidden when collapsed. Unknown data uses “Plan & usage” and an em dash; mobile billing navigation closes the drawer. No promotional headline, decorative engine graphic, or upgrade button.
- **Account:** Initials avatar, name, email, and dropdown indicator. The menu contains billing, API/webhooks, conditional administration, and sign out. Collapsed mode retains the avatar and accessible menu name.

### Do's and Don'ts

- Do preserve the neutral hierarchy, grouped navigation, explicit controls, and permission-aware links.
- Do keep billing and account information factual and compact.
- Don't carry marketing poster colors, oversized pill controls, glows, or decorative live indicators into sidebar navigation.
- Don't apply this sidebar-specific treatment as a replacement for the marketing design system.
