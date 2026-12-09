---
version: 1.3.0
name: Wazoo
colors:
  primary: "#FF8C00"
  primary-light: "#FFB74D"
  primary-dark: "#F57C00"
  highlight: "#FFAA00"
  selection: "#846CE4"
  void: "#040404"
  surface: "#0F0F0F"
  light-bg: "#F7F2E8"
  text: "#B0B0B1"
  text-muted: "#7C7C7C"
  text-muted-light: "#5C5548"
  primary-text: "#FF8C00"
  primary-text-light: "#9A4F00"
  white: "#FFFFFF"
  text-dark: "#1F1B14"
  line: "#262626"
  line-light: "#DDD5C4"
  focus: "#FF8C00"
  focus-light: "#9A4F00"
  status-attention: "#FF8C00"
  status-attention-light: "#9A4F00"
  status-active: "#FFFFFF"
  status-active-light: "#1F1B14"
  status-quiet: "#B0B0B1"
  status-quiet-light: "#1F1B14"
  status-muted: "#7C7C7C"
  status-muted-light: "#5C5548"
  status-error: "#FF8A80"
  status-error-light: "#B3261E"
typography:
  fonts:
    body: "IBM Plex Mono, monospace"
    headings: "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    wordmark: "Inter, sans-serif"
  scale:
    h1: "2.5rem"
    h2: "1.5rem"
    h3: "1.125rem"
    body: "1.0625rem"
    caption: "0.875rem"
motion:
  timing:
    fast: "0.2s"
    normal: "0.3s"
    slow: "0.6s"
  easing:
    standard: "ease"
    overshoot: "cubic-bezier(0.68, -0.55, 0.27, 1.55)"
shapes:
  border-radius: "8px"
---

# Wazoo Design System

A living reference and machine-readable specification for Wazoo's visual
identity.

## Overview

Wazoo builds persistent, neuro-symbolic memory infrastructure (world models as a
service) for AI agents. The design system reinforces a developer-first,
high-fidelity, and slightly quirky technical identity. It utilizes a
dark-mode-first, system-adaptive aesthetic with vibrant Sunset Orange accents
and monospaced typography.

## Colors

The color palette is strictly divided into functional semantic roles:

- **Primary Brand Accent:** Sunset Orange (`#FF8C00`) is used for primary
  actions, CTAs, links, and active states. It represents the energy of active
  reasoning and agent-driven commands.
- **System Adaptive Backgrounds:**
  - **Dark Mode (Default):** Void Black (`#040404`) is the standard background,
    preventing harsh contrast while maintaining deep black levels. Text uses
    `#B0B0B1` (gray) and headings use pure white (`#FFFFFF`).
  - **Light Mode (System-Adaptive):** Eggshell (`#F7F2E8`) background with Ink
    (`#1F1B14`) text, creating a warm, organic contrast instead of harsh cold
    whites.
- **Surface Elevation:** Elevated containers like cards, codeblocks, and menus
  use `#0F0F0F` in dark mode to stand out against the default background.

### Readable text

Every text color meets WCAG AA (4.5:1) on every background it sits on, in both
themes. `scripts/contrast_test.ts` checks this against `tokens.json`.

- **Orange as text** uses `--wz-primary-text`: brand orange in dark, `#9A4F00`
  in light. Brand orange on eggshell is about 2:1, so in light mode
  `--wz-primary` is for fills, underlines and marks, never text. Amber is
  decorative only in light mode.
- **Muted text in light mode** is `#5C5548` (6.6:1 on eggshell). Zinc
  `#71717A` is 4.3:1 there, under AA.
- **Text on an orange fill** is void or ink, never white (white is 2.3:1).
- **Selected text** is void on violet (5.1:1).
- **Controls** need a 3:1 boundary against their background. Hairlines
  (`--wz-line`, `--wz-border`) are decoration only.

## Typography

Wazoo uses a dual-font system to balance readability with high-tech character:

- **IBM Plex Mono:** The main typeface for body copy, buttons, tooltips, and
  code. Using a clean monospace font emphasizes the codebase-adjacent nature of
  the product.
- **Inter:** Reserved for the logotype, main page headings, and certain UI badge
  labels where sans-serif readability is preferred.

## Compact (tools)

Tools such as wtop and wboard show dense lists. They set
`data-wz-density="compact"` on an element, usually `<html>`, and get smaller
type:

- Body: IBM Plex Mono, `0.875rem`, line height `1.5`.
- Headings: Inter, `1.5rem`, `1.25rem` and `1rem`.
- Caption: `0.875rem`.

Everything else stays the same: colors, `8px` radius, `-0.025em` tracking and
the spacing scale. Compact adds two half steps, `2px` and `6px`, for tight rows.
Marketing pages do not use compact.

## Status roles

Tools show status with a shape and a word. Color only reinforces it. These are
roles, not a hue palette:

| Role      | Meaning           | Dark      | Light     |
| --------- | ----------------- | --------- | --------- |
| attention | Needs you         | `#FF8C00` | `#9A4F00` |
| active    | Working now       | `#FFFFFF` | `#1F1B14` |
| quiet     | Recent, no action | `#B0B0B1` | `#1F1B14` |
| muted     | Parked or done    | `#7C7C7C` | `#5C5548` |
| error     | Something failed  | `#FF8A80` | `#B3261E` |

- Orange is the only accent. It means "needs you".
- Red is only for errors.
- Hairlines between rows use `line`; keyboard focus uses `focus`.
- On light backgrounds, text uses `#9A4F00` instead of brand orange.
  `#FF8C00` on eggshell is about 2:1, under WCAG AA.
- Terminal UIs use the `terminal` section of `tokens.json`: a truecolor hex
  and a 256-color fallback for each role.

## Motion

Animation at Wazoo is split into two modalities:

1. **Purposeful transitions:** Smooth utility animations (e.g. `fadeIn`,
   standard scale/transparency changes) that guide users through interface state
   changes.
2. **Quirky interactions:** Playful hover states that add personality.

### Timing Tokens

- **Fast (`0.2s`):** Immediate response, e.g. text selection, buttons.
- **Normal (`0.3s`):** Standard transitions, e.g. fade-ins.
- **Slow (`0.6s`):** Intentioned transitions, e.g. logo rotation.

### Interactive Animations

- **Logo Spin:** On hover, the logo SVG rotates 360 degrees using the
  `overshoot` easing: `cubic-bezier(0.68, -0.55, 0.27, 1.55)`
- **Highlight (Quirk):** Highlight elements (`.quirk-highlight`) are rotated -1
  degree by default. On hover, they scale up to `1.1` and rotate to `2` degrees.
- **Breathe (Quirk):** Element pulses in scale (up to `1.04`) and opacity
  (`0.85` to `1`) continuously on a `4s` ease-in-out loop. In light mode, it
  pulses between Umber (`#4B4332`) and Ink (`#1F1B14`).
- **Glitch (Quirk):** Glitch badges display an RGB split and clip path
  distortion on hover.
- **World loop (Clayzo):** The home page hero loop is a seamless 24s, 30fps loop
  authored with [Clayzo](https://www.clayzo.com/) in
  `animations/author-world.ts`: a hub, orbiting memory nodes (some with moons),
  live edges, and recall pulses, in brand tokens only. The web is drawn through
  Clayzo's `dithering` effect (2 levels, 3px screen) so it reads as a low-bit
  printed plate in exactly three colors: the scene splits into orange and violet
  signals before dithering, and a color matrix maps them to Void, Sunset Orange
  (hub, hub edges, nodes) and Selection violet (orbit guides, side links, violet
  nodes), so no off-brand hues appear. The cursor drifts it with a two-layer
  parallax and carries a lens that sharpens the screen where you look. Players
  without runtime effects draw the plain vector loop. Run `bun run motion` to
  regenerate `motion/world.json` and `motion/player.js`. Playback makes no
  request to Clayzo. Under `prefers-reduced-motion` it draws a still frame
  instead of playing. Desktop only (1100px and up); it is removed on narrower
  screens. It sits in a fixed right-hand plate that bleeds off the top, right
  and bottom edges and may overlap the right edge of the copy slightly, behind a
  soft left-edge fade. On the light theme it stays a dark Void Black plate,
  since the loop is drawn on Void Black.

## Shapes

Wazoo uses a structured geometric language for user interface elements:

- **Border Radius:** All primary components (buttons, input fields, cards,
  system badges) use a standard **`8px`** corner radius. This gives a
  structured, modern layout while avoiding harsh point corners.
- **Elevation:** Surface borders use a subtle `1px` stroke instead of large
  gradients or heavy blur shadows to keep layouts feeling flat and mechanical.

## Do's and Don'ts

- **Don't:** Put artwork behind text. Give it its own region (offset, split or
  stacked) so copy keeps full contrast and the artwork keeps full strength. A
  slight overlap at an edge, behind a soft fade, is fine; full coverage is not.

- **Do:** Use `letter-spacing: -0.025em` on monospaced text to keep it looking
  modern.
- **Do:** Respect prefers-reduced-motion media queries by overriding all
  transitions/animations to `0.01ms`.
- **Do:** Set `border-radius: 8px` on buttons, inputs, and cards.
- **Don't:** Use pure white text on a pure black background—always use `void`
  (`#040404`) and `text` (`#B0B0B1`).
- **Don't:** Stretch, rotate, or recolor the logo SVG assets directly.
- **Don't:** Use pill-shaped shapes or rounded corners greater than `12px` on
  standard components.
