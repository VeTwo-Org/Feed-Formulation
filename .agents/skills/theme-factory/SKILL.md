---
name: theme-factory
description: Applies consistent, accessible themes to VeTwo websites, web applications, documentation, presentations, reports, and other digital artifacts while preserving the official VeTwo brand identity. Supports brand-compliant theme variations and standalone custom themes when explicitly requested.
license: Complete terms in LICENSE.txt
---

# VeTwo Theme Factory

## Purpose

Create, adapt, preview, and apply cohesive visual themes across VeTwo artifacts, including:

- Websites and landing pages
- React and Next.js applications
- Documentation and technical reports
- Presentations and slide decks
- HTML artifacts and standalone prototypes
- Dashboards, diagrams, and data visualizations

The default behavior is **VeTwo Brand Mode**: preserve VeTwo's approved identity and use theme design principles to improve composition, hierarchy, contrast, and consistency.

Do not automatically replace VeTwo's colors, typography, logo, or established design tokens with a preset theme.

## 1. Source of Truth

Before creating or applying a theme, inspect the available project files and identify the authoritative design references.

Use this precedence order:

1. Explicit requirements in the current user request.
2. Existing project design tokens and implementation constraints.
3. The project's `design.md` visual direction.
4. The VeTwo `brand-guidelines` skill.
5. This skill's theme adaptation rules.
6. Preset themes as inspiration, not as brand authority.

Read relevant files when available. Do not assume that a documented token file exists at a particular path without checking the repository.

If existing design tokens conflict with this document, do not silently rewrite them. Identify the conflict and follow the higher-priority project requirements.

## 2. VeTwo Brand Identity

### Core color palette

Use the existing VeTwo palette as the default foundation:

| Token | Value | Intended use |
|---|---|---|
| Background | `#0A0F0D` | Main dark canvas |
| Surface | `#121A16` | Cards, panels, and secondary surfaces |
| Elevated surface | `#18231E` | Dialogs, popovers, and elevated panels |
| Primary text | `#ECFDF5` | Headings and primary content |
| Secondary text | `#9CA3AF` | Supporting content and metadata |
| Soft green | `#6EE7B7` | Secondary emphasis and subtle highlights |
| Primary accent | `#10B981` | Primary actions, active states, and focus indicators |
| Alternate green | `#1F9D55` | Supporting brand emphasis when appropriate |
| Warning | `#F59E0B` | Warnings and caution states |
| Danger | `#EF4444` | Errors and destructive states |
| Information | `#06B6D4` | Informational states and technical indicators |

These values are the established baseline, not permission to ignore newer authoritative project tokens.

Do not introduce a preset's signature color as a replacement for the VeTwo accent. For example, do not replace the green identity with Next.js blue, a presentation theme's orange, or a generic SaaS purple.

### Typography

Preserve the established typography:

- **Inter (next/font/google):** English body, headings, and interface content.
- **Roboto Mono (next/font/google, selective):** code, identifiers, telemetry, and technical values.
- **PNU (local):** Arabic content and RTL layouts.
- Never introduce additional remote fonts; new themes preserve the Inter/Roboto Mono/PNU language mapping.

Use the fonts already configured by the project when available. Do not add another font family merely because a preset uses it.

### Logo and brand assets

- Use the official VeTwo logo and approved variants.
- Preserve the logo's aspect ratio and intended clear space.
- Do not recolor, reconstruct, or replace the logo without explicit authorization.
- Do not introduce another organization's branding into a VeTwo artifact.

## 3. Theme Modes

Select a mode based on the user's request and the artifact's purpose.

### Mode A — VeTwo Brand Mode (default)

Apply the existing VeTwo palette, typography, and identity while improving:

- Visual hierarchy
- Surface differentiation
- Spacing and alignment
- Border and shadow restraint
- Component consistency
- Data visualization clarity
- Responsive behavior
- Accessibility and readability

This is the default for VeTwo websites, applications, documentation, dashboards, and branded presentations.

### Mode B — VeTwo-Inspired Variation

Use when the user requests a fresh visual direction while retaining VeTwo's identity.

You may experiment with:

- Layout and composition
- Surface layering
- Neutral supporting tones
- Border and shadow treatments
- Accent distribution and intensity
- Illustration and diagram styles
- Density and information hierarchy
- Motion and transitions

Keep the approved VeTwo colors and fonts authoritative. Additional colors must serve a clear purpose, remain compatible with the palette, and never create ambiguous status meanings.

Present the proposed variation for review before making broad or irreversible changes.

### Mode C — Standalone Custom Theme

Use only when the user explicitly requests a separate, independent theme or an unbranded artifact.

In this mode, create a cohesive palette and typography system appropriate to the requested artifact. Do not apply VeTwo branding automatically if the user has explicitly asked for a different identity.

Keep standalone theme files separate from VeTwo's canonical brand tokens. Never modify the shared brand system simply to support one independent artifact.

## 4. Preset Theme Inspiration

The following themes may be used as sources of design ideas:

1. **Ocean Depths** — calm composition, restrained blues, and strong visual hierarchy.
2. **Sunset Boulevard** — warm accents, energetic contrast, and expressive emphasis.
3. **Forest Canopy** — organic layers, grounded neutrals, and natural tonal variation.
4. **Modern Minimalist** — disciplined spacing, quiet surfaces, and typography-led layouts.
5. **Golden Hour** — warm highlights and rich supporting tones.
6. **Arctic Frost** — crisp surfaces, cool neutrals, and clean separation.
7. **Desert Rose** — muted supporting colors and softer visual hierarchy.
8. **Tech Innovation** — technical layouts, structured information, and confident accents.
9. **Botanical Garden** — organic shapes, layered greens, and natural visual rhythm.
10. **Midnight Galaxy** — deep surfaces, luminous highlights, and atmospheric contrast.

These descriptions are conceptual guidance, not verified specifications for the original theme files.

When adapting a preset for VeTwo, preserve its useful design principles rather than copying its palette and fonts wholesale.

For example:

- Adapt Midnight Galaxy's depth and restrained glow using VeTwo's dark surfaces and emerald accent.
- Adapt Modern Minimalist's whitespace and typographic hierarchy using VeTwo's approved fonts.
- Adapt Tech Innovation's structured data presentation for veterinary telemetry and engineering dashboards.
- Adapt Forest Canopy's layered composition without replacing the official green palette.

If the original theme specifications are unavailable, do not claim to have inspected them.

## 5. Theme Selection and Preview

When the user requests a theme for a specific artifact:

1. Identify the artifact type, intended audience, and existing brand constraints.
2. Inspect the applicable design references and existing theme files.
3. Determine whether the request calls for VeTwo Brand Mode, a VeTwo-inspired variation, or a standalone custom theme.
4. Present meaningful alternatives only when a genuine choice is necessary.
5. Preview the proposed theme using a representative sample of the target artifact.
6. Check typography, contrast, component states, and responsive behavior.
7. Apply the approved theme consistently.

Do not require the user to choose among ten preset themes when their request already specifies the desired brand or direction.

### Theme showcase

If `theme-showcase.pdf` exists in the skill's available assets and the user wants to review the original preset themes, display the existing file without modifying it.

If the showcase is missing, explain that it is unavailable. Do not fabricate a preview or claim to have shown the original themes.

When useful, create a separate VeTwo-compliant comparison preview. Clearly distinguish a newly generated preview from the original showcase.

## 6. Theme Tokens

Prefer semantic tokens over hard-coded colors scattered across components.

A token system may include:

- `color.background`
- `color.surface`
- `color.surface.elevated`
- `color.text.primary`
- `color.text.secondary`
- `color.accent`
- `color.border`
- `color.focus`
- `color.status.success`
- `color.status.warning`
- `color.status.danger`
- `color.status.info`
- `font.heading`
- `font.body`
- `font.arabic`
- `font.mono`
- `radius.control`
- `radius.card`
- `radius.dialog`
- `shadow.card`
- `shadow.dialog`
- `motion.duration.fast`
- `motion.duration.normal`
- `motion.easing.standard`

These names are illustrative. Reuse the repository's established naming conventions when they already exist.

Rules:

- Keep canonical brand tokens separate from artifact-specific theme overrides.
- Prefer CSS custom properties or the project's existing token mechanism.
- Avoid duplicated token definitions across unrelated files.
- Do not introduce a second competing source of truth.
- Preserve backward compatibility with existing components.
- Document meaningful new tokens and their intended usage.

## 7. Accessibility and Readability

A theme is not complete until its contrast and interaction states have been evaluated.

- Target WCAG 2.2 AA for applicable interface content.
- Aim for AAA contrast for normal text wherever practical.
- Use at least 4.5:1 contrast for normal text and 3:1 for large text, subject to applicable WCAG criteria.
- Provide visible keyboard focus indicators.
- Do not communicate status through color alone.
- Check text, borders, controls, icons, and disabled states individually.
- Verify legibility in both dark and light environments where the artifact supports them.
- Preserve reduced-motion preferences.
- Verify Arabic typography, mixed Arabic-English content, and RTL layouts when relevant.

Do not claim compliance based only on the palette's appearance. Evaluate actual foreground/background combinations and interactive states.

## 8. Artifact-Specific Guidance

### Websites and web applications

- Use the project's existing component library and design system.
- Keep page layouts responsive and interaction states consistent.
- Prefer semantic tokens and reusable components.
- Avoid introducing unnecessary dependencies for visual effects.
- Check loading, empty, error, hover, focus, active, and disabled states where applicable.
- Respect the project's `design.md` and frontend implementation guidelines.

### Presentations and documents

- Apply a consistent type scale and spacing rhythm.
- Keep headings, body text, captions, and data labels visually distinct.
- Use color to reinforce hierarchy, not decorate every element.
- Ensure diagrams, tables, and charts remain readable when exported or projected.
- Preserve the intended identity across every page or slide.

### Dashboards and technical reports

- Prioritize information density, legibility, and meaningful grouping.
- Use tabular numerals for aligned measurements when supported.
- Distinguish measured values, warnings, errors, and unavailable data.
- Keep units and labels explicit.
- Avoid decorative gradients, glows, or motion that obscure operational information.

### Data visualizations

- Use colors that remain distinguishable and accessible.
- Preserve consistent meanings for status colors across the artifact.
- Do not use the same color for conflicting semantic meanings.
- Provide labels, legends, patterns, or other non-color distinctions where needed.
- Never invent data to make a preview appear complete.

## 9. Implementation and Verification

Before applying a theme to an existing project:

1. Inspect the relevant files, tokens, components, and available theme assets.
2. Determine the smallest appropriate set of changes.
3. Reuse existing dependencies and components whenever practical.
4. Avoid unrelated refactors or destructive changes.
5. Preserve the project's public interfaces and established behavior.

After implementation:

- Run the relevant tests and project checks.
- Verify that the intended tokens are applied consistently.
- Inspect representative pages, slides, or components.
- Test responsive layouts and RTL behavior when applicable.
- Check contrast and focus states.
- Confirm that no preset accidentally replaced VeTwo's identity.
- Report what changed, what was tested, and any remaining limitations.

Never report a preview, test, build, or visual inspection as completed unless it actually occurred.

## 10. Final Principles

1. VeTwo's established brand identity takes precedence over preset themes.
2. A theme is a reusable visual system, not merely a color palette.
3. Borrow composition, hierarchy, and presentation techniques without copying another brand's identity.
4. Keep brand tokens, theme overrides, and standalone themes separate.
5. Optimize for readability, accessibility, consistency, and the artifact's real purpose.
6. Prefer a small, coherent system over unnecessary customization.
7. Preserve existing project conventions unless the user explicitly requests a change.

**Default rule:** Apply VeTwo's identity first. Use preset themes as inspiration. Create a new visual identity only when explicitly requested.
