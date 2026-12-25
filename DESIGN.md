---
name: Feed Formulation
description: A monochrome paper-and-ink veterinary field guide for species-specific ration formulation and transparent workflow learning.
colors:
  black: "#000000"
  white: "#FFFFFF"
  ink-50: "#FAFAFA"
  ink-100: "#F5F5F5"
  ink-300: "#D4D4D4"
  ink-400: "#A3A3A3"
  ink-600: "#525252"
  ink-700: "#404040"
  ink-800: "#262626"
  ink-900: "#171717"
  ink-950: "#0A0A0A"
  night-surface: "#0C0C0C"
  night-elevated: "#141414"
  night-rule: "#2E2E2E"
typography:
  display:
    fontFamily: "Fraunces, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontSize: "clamp(2.85rem, 6vw, 5.2rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Fraunces, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontSize: "clamp(2rem, 4vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Fraunces, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
  data:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
rounded:
  hairline: "2px"
  sm: "4px"
  md: "6px"
  pill: "9999px"
spacing:
  base: "4px"
  gutter: "20px"
  section: "80px"
  container: "1240px"
components:
  button-primary:
    backgroundColor: "{colors.ink-950}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.hairline}"
    padding: "16px 24px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink-950}"
    typography: "{typography.body}"
    rounded: "{rounded.hairline}"
    padding: "10px 16px"
    height: "40px"
  paper-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink-950}"
    rounded: "{rounded.md}"
    padding: "24px"
  ledger-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink-950}"
    typography: "{typography.body}"
    padding: "20px 0"
  chip:
    backgroundColor: "{colors.ink-100}"
    textColor: "{colors.ink-950}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "4px 10px"
---

# Design System: Feed Formulation

## Overview

**Creative North Star: "The Monochrome Veterinary Field Guide"**

Feed Formulation is designed as a black-and-white laboratory field guide: the calm, ordered surface of a naturalist's specimen book combined with the rigor of a clinical reference. Pages are composed rather than assembled from repeated cards. Serif display headlines establish editorial authority, hairline rules and numbered entries organize information like a printed ledger, and botanical line art gives the species index a memorable visual identity without inventing scientific data.

The system is light-first and strictly monochrome. Default surfaces use white paper with near-black ink and neutral rules; dark mode inverts to a black night surface with near-white ink. All semantic colour tokens come from `tokens/tokens.css`, which consumes the neutral primitives in `tokens/Color.css` and mirrors `tokens/design-tokens.json`. No hue is permitted anywhere in the interface. The interface should feel quiet, legible, and credible to veterinary students studying for long sessions. It rejects generic SaaS dashboards, icon-card grids, glassmorphism, loud gradients, and decorative dashboard chrome.

**Key Characteristics:**
- Pure white or black surfaces with a subtle grain overlay and faint neutral tonal washes.
- Hairline rules, open ledger rows, and generous section rhythm instead of boxed card grids.
- Fraunces serif display type paired with Instrument Sans body copy and IBM Plex Mono for labels, data, formulas, and metadata.
- Near-black/near-white ink as the structural anchor; tonal contrast and weight carry emphasis instead of colour.
- Ledger-style metadata (mono uppercase micro-labels, specimen numbers, figure captions).
- Flat, editorial depth: tonal separation and hairline borders do most of the work; only the paper-panel surface carries a soft ambient shadow.

## Colors

The palette is a pure neutral ink scale from black to white, defined by `tokens/Color.css` and exposed semantically in `tokens/tokens.css`. Depth, state, and emphasis are communicated through tone, weight, pattern, borders, and text labels—never hue.

### Light theme
- **White** (`#FFFFFF`): page background, raised surfaces, and cards.
- **Ink 50** (`#FAFAFA`): sidebar and quiet recessed surface.
- **Ink 100** (`#F5F5F5`): secondary chips, inset surfaces, and selected nav states.
- **Ink 300** (`#D4D4D4`): hairline borders and dividers.
- **Ink 400** (`#A3A3A3`): inputs and tertiary tones.
- **Ink 600** (`#525252`): muted supporting copy and metadata.
- **Ink 700** (`#404040`): soft ink and destructive text.
- **Ink 950** (`#0A0A0A`): primary text, actions, active controls, and focus structure.

### Dark theme
- **Black** (`#000000`): page background.
- **Night surface** (`#0C0C0C`): low surface and cards.
- **Night elevated** (`#141414`): popovers and menus.
- **Ink 50** (`#FAFAFA`): primary text, actions, and active controls.
- **Ink 300** (`#D4D4D4`): destructive text and supporting tones.
- **Ink 400** (`#A3A3A3`): muted supporting copy and metadata.
- **Night rule** (`#2E2E2E`): hairline borders and dividers.

Species accents are reserved for specimen identification only: each species entry carries a small tonal accent tile or diamond drawn from the neutral `--species-accent-1` through `--species-accent-8` ramp. These values shift between ink tones in light mode and near-white tones in dark mode; they never introduce hue or carry layout chrome.

### Named Rules
**The Monochrome Rule.** No hue anywhere in the interface. Use neutral ink steps, line weight, spacing, and labels to distinguish hierarchy and state.

**The Rarity Rule.** Strong ink fills mark meaning, not decoration. Keep high-contrast blocks on primary actions, active states, formula results, and small marks; do not flood sections with inverted fills.

## Typography

**Display Font:** Fraunces (with Iowan Old Style / Palatino / Georgia fallbacks)  
**Body Font:** Instrument Sans (with system sans fallbacks)  
**Label/Mono Font:** IBM Plex Mono (with monospace fallbacks)

**Character:** Fraunces brings an editorial, slightly organic voice to headings and specimen names. Instrument Sans keeps long educational explanations clear and contemporary. IBM Plex Mono supplies the field-notebook precision required for labels, IDs, formulas, units, and data tables.

### Hierarchy
- **Display** (600, `clamp(2.85rem, 6vw, 5.2rem)`, 0.95 line-height, -0.035em tracking): page heroes. Italic emphasis phrases use the primary ink tone.
- **Headline** (600, 2–3rem, tight leading): section titles. Keep max-width balanced and allow generous space above.
- **Title** (600, 1.25–1.5rem): step titles, species ledger entries, panel headings.
- **Body** (400, 1rem–1.125rem, 1.65–1.75 line-height): descriptions and explanations. Long-form workflow copy is bounded to 68ch.
- **Label** (500, 0.6875rem, 0.14em tracking, uppercase, mono): section metadata, figure labels, specimen numbers, and field tags. Never use as an eyebrow kicker above a headline.
- **Data** (400–500, 0.75–0.9rem, mono): formula expressions, substitutions, IDs, units, and provenance tables.

## Layout

The page frame is a centered `1240px` container with `20px` mobile gutters and `32px` gutters from the `sm` breakpoint. Editorial sections are separated by generous vertical space (roughly `64px–96px`) and hairline rules; content uses asymmetric two-column arrangements rather than uniform card grids. The home page pairs a display hero with the botanical plate, then presents a tabbed species ledger, a ruled three-step method, and a data-foundation strip. Species pages use a specimen header, a three-column facts band, and a focus/feed-types split. Workflow pages pair a sticky contents rail with a measured reading column (max ~780px) and keep step content in numbered editorial blocks.

Spacing follows a 4px base rhythm. Breakpoints are Tailwind defaults: `sm 640px`, `md 768px`, `lg 1024px`, `xl 1280px`.

## Elevation & Depth

The system is flat-by-default and editorial. Hierarchy comes from neutral tonal steps, hairline borders, numbered markers, and whitespace. Only `.paper-panel` (specimen plates, sidebars, data strips) lifts slightly from the page using a border plus a soft, low-opacity two-layer neutral shadow. Popovers, menus, and sheets use standard Radix overlay elevation. Do not add decorative glass blur, heavy drop shadows, or offset hard shadows.

## Shapes

Corners are crisp and restrained: buttons and chips use a `2px` hairline radius, panels use `6px` (`--radius`), and circular forms are reserved for the specimen seal and thumbnails. Borders are 1px hairline rules. The visual vocabulary favors ruled rows, diamonds, numbered serif figures, and rectangular botanical plates with inner keylines and crosshair registration marks. Avoid pill-shaped containers and neon rounded cards.

## Components

### Buttons
- **Shape:** `2px` radius, 1px transparent border.
- **Primary:** near-black ink fill with white text in light mode (inverted in dark mode), `48px` tall at `lg` with `24px` horizontal padding; `40px` default. Hover reduces opacity to 88%.
- **Outline:** transparent fill with `--border`, hover shifts border toward ink and fills with `secondary/60`.
- **Ghost / Link:** quiet text or secondary hover fill; the `.link-underline` utility draws a thin ink underline that saturates on hover.
- **Focus:** visible 2px ink-tinted ring with offset; active press shifts 1px.

### Chips & Badges
- **Style:** compact mono uppercase labels or quiet hairline badges on deep neutral surfaces; species category chips use the species tonal accent tint.
- **State:** decorative metadata only; not interactive filters; distinguish states with labels and tonal pattern, never colour alone.

### Cards / Panels
- **Corner Style:** `6px` for `.paper-panel`; species entries are open ledger rows without a surrounding card box.
- **Background:** white surface with a hairline rule in light mode; near-black surface in dark mode. Open rows sit directly on the page background.
- **Shadow Strategy:** flat except the soft ambient `.paper-panel` shadow.
- **Border:** 1px `--border`; sections use stronger `foreground/20` top rules to mark chapter breaks.
- **Internal Padding:** `24px–32px` for panels; `20px` vertical rhythm for ledger rows.

### Inputs / Fields
- Inputs and selects inherit the hairline border, surface background, and crisp `2px–6px` radius. Focus states shift to the ink ring; error states use the destructive token with text and icon labels. The current site surface is reference-only and does not expose a ration form.

### Navigation
- **Masthead:** sticky background bar with a hairline bottom rule. The brand lock-up pairs an ink tile with the serif wordmark and a mono sub-label. Desktop links are quiet Instrument Sans with a 1px ink underline marking the active page; the Learning Hub is an outline button.
- **Dropdown / Mobile Sheet:** species index lists names with category captions; mobile uses a right-side sheet with section labels and the same species ledger.
- **Workflow Section Nav:** sticky mono/sans contents list with a hairline left rail; active/hover links pick up an ink rule. On mobile it collapses to wrapped anchor links above the article.

### Signature Component: Field-Guide Plate
- `FieldGuidePlate` is an authored SVG anatomical ration plate: a rectangular plate with corner registration marks, a four-axis nutrient grid (FORAGE, ENERGY, PROTEIN, MINERALS), botanical stalks, seed dots, and a faint measurement ring. It is decorative and labeled as Fig. 1. Species pages reuse the plate grammar as a specimen seal with crosshairs and the species icon.
- Diagrams in workflow pages sit on a surface inside a hairline frame with a mono "Fig." caption; generated canonical SVGs are never restyled internally.

### Learning Hub & Workflow Pages
- Learning hub lists workflows as open ruled ledger entries with an icon tile, domain label, step count, level tags, and an outline action.
- Workflow pages are long-form reading surfaces: numbered serif step numerals, mono operation tags, ruled input tables, boxed formula expressions, inverted ink final-result panels, provenance tables, sticky contents, and a colophon-like footer. Formula and provenance data are rendered verbatim from the shared publishing model.

## Do's and Don'ts

### Do:
- **Do** use the monochrome tokens in `tokens/tokens.css`, neutral surfaces, and hairline rules as the default composition.
- **Do** pair Fraunces display headings with Instrument Sans body copy and IBM Plex Mono for all labels, formulas, units, and data.
- **Do** use ledger rows, numbered steps, and asymmetric editorial splits instead of repeated card grids.
- **Do** keep high-contrast ink fills meaningful; use them for emphasis, active state, and result highlights.
- **Do** preserve the light-first default while supporting the black night theme.
- **Do** maintain WCAG AA contrast, visible focus rings, semantic landmarks, and reduced-motion support.
- **Do** render species, workflow, formula, provenance, and trace content only from existing canonical sources.

### Don't:
- **Don't** introduce hue anywhere; status and emphasis are carried by tone, icon, label, or pattern.
- **Don't** add eyebrow/kicker labels above headings or turn labels into decorative pills.
- **Don't** build pages from generic icon + heading + text cards.
- **Don't** use gradient text, glassmorphism, blur panels, hard offset shadows, or neon glows.
- **Don't** use colored borders thicker than 1px as decorative side stripes.
- **Don't** use monospace for prose or emoji as icons; use Lucide icons consistently.
- **Don't** invent scientific values, formulas, testimonials, or data provenance for layout convenience.
- **Don't** override generated workflow diagrams or canonical publishing-model content inside the renderer.
