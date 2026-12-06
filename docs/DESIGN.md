---
name: Tarang Hirani — Wildlife Photography
colors:
  charcoal: "#080808"
  parchment: "#FFFFFF"
  paper: "#F5F5F3"
  smoke: "#525252"
  sage: "#C4956A"
typography:
  display:
    fontFamily: Playfair Display
    weights: [400, 500, 600, 700]
    tracking: "-0.01em"
    leading: 1.05
  body:
    fontFamily: Newsreader
    weights: [300, 400, 500, 600]
    italic: [400]
    axes: [opsz]
    fontSize: 17px
    leading: 1.65
    minimumSize: 14px
  eyebrow:
    fontFamily: Newsreader
    fontWeight: 500
    fontSize: 14px
    tracking: "0.20em"
    case: UPPERCASE
  cta:
    fontFamily: Newsreader
    fontWeight: 500
    fontSize: 17px
    tracking: "0.01em"
    case: Sentence
rounded:
  image: 8px
  typography: 0px
motion:
  fade-up: "0.8s ease-out"
  fade-in: "1s ease-out"
  slow-zoom: "20s ease-out"
---

# Design System

## Overview
Monochrome with a single warm accent. Image-led, restrained, considered.
The system exists to frame wildlife photography — typography and layout support, never compete. Generous negative space; quiet rhythm; no decorative effects.

## Colors
- **Charcoal** (#080808): Primary dark surface; primary text on light surfaces
- **Parchment** (#FFFFFF): High-key surface; primary text on dark surfaces
- **Paper** (#F5F5F3): Default light surface — a warm off-white that reduces glare
- **Smoke** (#525252): Secondary text on light surfaces only (body, metadata, captions)
- **Sage** (#C4956A): The warm accent — hairlines, thin borders, and accent text on **dark** surfaces (7.5:1 on charcoal). Never a large fill (≤5% of any composition). Sage is only 2.45:1 on paper, so it must not carry accent *text* on light surfaces.
- **Bark** (#8C5E30): The same accent, darkened for accent **text on light (paper) surfaces** — eyebrows and small labels — where it reaches 5.1:1 (WCAG AA). One accent hue, two surface-tuned tints; sage still owns hairlines and dark-surface accents.

Text hierarchy on dark uses **white opacity** (100 / 80 / 45–60 / 25–30 / 5–10), not greys.
Text hierarchy on light uses charcoal at 100% / smoke at 100% / smoke at 50–60% / charcoal at 10–15% (hairlines).

## Typography
- **Headlines**: Playfair Display, 600, tracking `-0.01em`, Title Case
- **Body**: Newsreader (optical size 6–72), 400, 17px, leading 1.65
- **Eyebrows**: Newsreader, 500, 14px, tracking `0.20em`, UPPERCASE — bark on light surfaces, sage on dark
- **CTAs**: Newsreader, 500, 17px (`text-cta`), tracking `0.01em` (`tracking-cta`), sentence case in the source string. Shared classes live in `components/ui/cta.tsx`.
- **Minimum size**: 14px for all text, everywhere.
- **Pairing rule**: Playfair speaks, Newsreader informs. Headings, pull quotes and nav links stay in Playfair.

## Components
- **Buttons**: Square corners, 1px border, padding 18px 30px, sentence-case label followed by a `→` glyph. Solid white on dark hovers to sage fill with charcoal text; outline on dark hovers to a sage border and text. On light surfaces the hover tint is bark. No rounded pills.
- **Forest** (#182D09): dark surface for contact and enquiry sections (home enquiry, /testimonials contact band) and the destination Essentials card.
- **Attribution**: Name in Playfair 500, then "Place, *date*" in Newsreader 17px. Never middle dots. See `components/ui/Attribution.tsx`.
- **Inputs**: 1px hairline border (white/15 on dark, charcoal/15 on light), transparent fill
- **Cards / image tiles**: Subtle ~8px radius on photographs only; no shadow, no elevation
- **Hairline accent**: A 1px sage rule, 12–48px long, precedes major typographic blocks
- **Section rhythm**: Eyebrow → Headline → Body → CTA, with generous vertical spacing between beats
- **Motion**: Fade-up (24px rise) on scroll reveal, fade-in for global loads (1s), slow-zoom on hero imagery (20s). Arrow nudges 4px on hover (300ms). No bouncy easing. `prefers-reduced-motion` turns off all animation and transitions.

## Do's and Don'ts
- **Do** pick one surface per composition — charcoal or paper — and stay with it
- **Do** let photography occupy the majority of any composition that includes an image
- **Do** maintain generous margins and vertical breathing room
- **Do** use sage for hairlines, thin borders, and accent labels on dark surfaces; use bark for accent labels on light (paper) surfaces so text meets WCAG AA
- **Don't** introduce new hues, gradients (except charcoal-to-transparent overlays for image legibility), or color washes
- **Don't** use drop shadows, glows, bevels, or textures
- **Don't** use rounded-pill buttons or mix radii within a composition
- **Don't** use smoke text on dark surfaces, or white-opacity text on light surfaces
- **Don't** center-stack large text blocks on top of a photograph
