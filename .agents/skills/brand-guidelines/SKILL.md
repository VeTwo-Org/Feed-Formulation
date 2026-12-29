---
name: brand-guidelines
description: Applies the official VeTwo brand identity, design tokens, typography, accessibility requirements, and visual language to websites, web applications, UI components, diagrams, documentation, presentations, and other project artifacts. Use whenever VeTwo branding or visual consistency matters.
license: Complete terms in LICENSE.txt
---

# VeTwo Brand Guidelines

## 1. Overview

This skill defines the authoritative visual identity and brand-application rules for **VeTwo**.

VeTwo is an open-source veterinary technology and software engineering ecosystem combining veterinary care, scientific computing, IoT infrastructure, data systems, and smart automation for animal healthcare.

**Official tagline:**

> Revolutionizing Veterinary care through Engineering & Code

**Official website:** https://vetwo.dev

The visual identity must communicate:

- Engineering precision and technical credibility.
- Modern veterinary technology and animal healthcare.
- Open-source collaboration and developer friendliness.
- Intelligent automation, connected systems, and reliable data.
- A distinctive, polished, dark technical aesthetic.

The desired visual direction is **dark engineering interfaces with emerald accents, precise typography, layered surfaces, and purposeful technical visualizations**.

This is VeTwo's identity. Do not substitute another company's branding.

## 2. Non-Negotiable Brand Rules

1. VeTwo's official design tokens are the source of truth for colors and design values.
2. Never apply Anthropic's colors, fonts, logo, or brand identity to VeTwo artifacts.
3. Never invent, redraw, distort, or replace the official VeTwo logo when the authentic asset is available.
4. Do not introduce a competing visual identity or an unrelated accent palette.
5. Do not hardcode conflicting brand values into individual components when an existing design-token system is available.
6. Do not change the established design system merely to accommodate a third-party template or component library.
7. Third-party libraries must inherit VeTwo's design tokens rather than dictate its visual identity.
8. Preserve readability, contrast, semantic meaning, keyboard accessibility, and responsive behavior.
9. Prefer existing approved project assets and tokens over duplicating them.
10. If an authoritative brand value is unavailable, inspect the project's existing configuration before introducing a new one.

## 3. Official Color Palette

Use the following palette as the default dark-theme foundation.

### Core colors

| Token | Value | Intended use |
|---|---|---|
| `--vt-background` | `#0A0F0D` | Main page and application background |
| `--vt-surface` | `#121A16` | Cards, panels, navigation, and primary containers |
| `--vt-surface-elevated` | `#18231E` | Dialogs, elevated cards, popovers, and active surfaces |
| `--vt-text-primary` | `#ECFDF5` | Main text and prominent headings |
| `--vt-text-secondary` | `#9CA3AF` | Secondary labels, descriptions, and supporting text |
| `--vt-green-soft` | `#6EE7B7` | Secondary green emphasis and selected decorative details |
| `--vt-accent` | `#10B981` | Primary actions, active states, links, focus indicators, and key highlights |
| `--vt-green-alternate` | `#1F9D55` | Supporting green emphasis where contrast permits |

### Semantic colors

| Token | Value | Intended use |
|---|---|---|
| `--vt-warning` | `#F59E0B` | Warnings and caution states |
| `--vt-danger` | `#EF4444` | Errors, destructive actions, and critical states |
| `--vt-info` | `#06B6D4` | Informational states and technical annotations |

### Color usage rules

- Use `#0A0F0D` as the primary background, not as a universal fill for every component.
- Use `#121A16` and `#18231E` to establish clear surface hierarchy.
- Use `#ECFDF5` for primary text and `#9CA3AF` for secondary text, subject to contrast verification.
- Reserve emerald accents for meaningful actions, interactive states, and selected visual highlights.
- Use soft green for supporting emphasis, not for every heading or paragraph.
- Apply warning, danger, and informational colors semantically and consistently.
- Never communicate status through color alone. Add labels, icons, descriptions, or other distinguishable cues.
- Avoid excessive neon effects, saturated gradients, and green glow on every component.
- Use gradients and translucent layers only when they strengthen the intended hierarchy.
- Do not introduce Anthropic orange, blue, or olive as VeTwo brand accents.

### CSS custom properties

Use these names as a conceptual mapping. If the project already defines equivalent tokens, extend or map the existing tokens instead of creating a competing naming system.

```css
:root {
  --vt-background: #0A0F0D;
  --vt-surface: #121A16;
  --vt-surface-elevated: #18231E;

  --vt-text-primary: #ECFDF5;
  --vt-text-secondary: #9CA3AF;

  --vt-green-soft: #6EE7B7;
  --vt-accent: #10B981;
  --vt-green-alternate: #1F9D55;

  --vt-warning: #F59E0B;
  --vt-danger: #EF4444;
  --vt-info: #06B6D4;
}
```

These variables define the conceptual brand palette. The project's actual CSS, Tailwind, and component tokens remain authoritative for implementation.

## 4. Typography

### Approved typefaces

**English body, headings, and interface text:** Inter via `next/font/google` (weights 400/500/600/700; fetched at build, self-hosted at runtime)

**English display headings and short emphasized phrases:** Inter display role (`--font-display`); reserved emphasis only, never body text

**Arabic headings and body text:** PNU (local statics)

**Code, identifiers, terminal output, and technical data:** Roboto Mono via `next/font/google` (weights 400/500/600), selective use only

Use the font already configured by the project when it matches these requirements. Do not load duplicate font packages or redundant font files.

### Font hierarchy

| Context | Recommended weight |
|---|---|
| Large display headings | 600–700 |
| Page and section headings | 600–700 |
| Card headings | 500–600 |
| Body text | 400 |
| Secondary descriptions | 300–400, when readable |
| Buttons and navigation | 500–600 |
| Code and technical identifiers | 400–500 |

### Typography rules

- Use a clear hierarchy instead of making every heading oversized or bold.
- Maintain comfortable line lengths and sufficient line height.
- Use monospaced typography only where it adds technical meaning.
- Keep body text readable at normal interface sizes.
- Avoid decorative fonts that conflict with the technical identity.
- Do not use Poppins or Lora as default VeTwo brand fonts.
- Ensure Arabic glyphs, punctuation, numerals, and mixed Arabic-English technical strings render correctly.
- Use appropriate font fallbacks if an approved font cannot load.
- Do not rely on system-installed fonts being present in production. Bundle or load approved web fonts through the project's existing, legally compliant font-loading strategy.

## 5. Layout and Component Styling

### General visual language

VeTwo interfaces should feel like a cohesive, professionally engineered software product.

Prefer:

- Clear alignment and predictable spacing.
- Structured content sections and strong information hierarchy.
- Subtle borders and layered dark surfaces.
- Restrained shadows and deliberate elevation.
- Consistent icon sizes and stroke weights.
- Clear interactive states and purposeful visual feedback.
- Generous spacing around important content.
- Dense technical information only where it serves the task.

Avoid:

- Generic template-like layouts without a distinctive visual direction.
- Excessive cards nested inside other cards.
- Unnecessary gradients, glows, blur, and glass effects.
- Randomly changing corner radii, spacing, shadows, and border colors.
- Decorative charts or dashboards that imply nonexistent data.
- Animations that interfere with reading or interaction.

### Spacing and geometry

Use the existing project spacing scale. Where no scale exists, prefer an 8-point spacing rhythm with smaller increments when needed for compact controls.

Recommended radius categories:

- Small: approximately 8px.
- Medium: approximately 12–16px.
- Large: approximately 20–24px.
- Pill: fully rounded, reserved for suitable badges and controls.

Use responsive layouts and fluid sizing rather than relying on fixed desktop dimensions.

### Borders, shadows, and focus

- Prefer subtle borders such as `rgba(255, 255, 255, 0.08)` or the project's approved equivalent.
- Use shadows to establish meaningful elevation, not to decorate every element.
- Use a visible focus indicator based on `#10B981`, with approximately a 2px outline and a 2px offset where appropriate.
- Never remove keyboard focus styling without providing an equally visible replacement.
- Ensure hover, active, selected, disabled, loading, and error states are visually distinguishable.

## 6. Motion and Visual Effects

Motion should communicate hierarchy, causality, interaction, and system activity.

Appropriate uses include:

- Subtle entrance transitions.
- Carefully controlled section reveals.
- Interactive technical diagrams.
- Restrained hover and focus feedback.
- Lightweight telemetry-inspired visualizations when supported by real data.
- Purposeful transitions between related states.

Rules:

- Prefer short, intentional transitions over constant animation.
- Do not animate every card, label, or icon independently.
- Avoid expensive effects that degrade scrolling or interaction responsiveness.
- Respect `prefers-reduced-motion`.
- Disable or simplify parallax, tilt, magnetic movement, particles, and decorative loops when reduced motion is requested.
- Keep essential information available without animation.
- Do not simulate live telemetry or system activity unless it is backed by real data or explicitly identified as a demonstration.

## 7. Logo and Brand Assets

- Use the authentic VeTwo logo and approved variants from the repository.
- Preserve aspect ratio, clear space, and original artwork.
- Use appropriate light or dark variants where available.
- Never recolor the logo arbitrarily, distort it, recreate it with text, or combine it with another company's identity.
- Do not generate a replacement logo when the official asset cannot be found.
- If an asset is missing, report the missing asset and use a neutral, non-deceptive fallback only where necessary.
- Keep logos, favicons, and social preview images consistent with the established brand.

## 8. Accessibility and Contrast

Target WCAG 2.2 AA for the complete interface, with AAA-level contrast for normal body text where the chosen color combination permits it.

Requirements:

- Normal text contrast: aim for at least 7:1.
- Interactive components and meaningful graphical indicators: at least 4.5:1 where applicable, with the relevant WCAG non-text contrast requirements also checked.
- Do not assume a palette color is accessible simply because it belongs to the brand.
- Verify the actual foreground/background pair for text, controls, borders, icons, and focus states.
- Use semantic HTML and accessible component primitives.
- Provide visible keyboard focus and logical navigation order.
- Support keyboard interaction for menus, dialogs, tabs, and other interactive elements.
- Respect reduced-motion preferences.
- Provide meaningful accessible names for controls and informative images.
- Never use color as the only means of conveying information.
- Verify contrast for hover, disabled, selected, and other relevant states, not only the default state.

If a brand color fails contrast requirements in a particular context, choose an accessible combination or adjust that contextual treatment. Do not silently redefine the canonical brand palette.

## 9. English, Arabic, and RTL

VeTwo supports English and Arabic.

- English is the canonical source for technical content.
- Arabic content should be a faithful translation or summary, not an invented alternative.
- Support both LTR and RTL layouts throughout the interface.
- Prefer CSS logical properties such as `margin-inline`, `padding-inline`, `inset-inline-start`, and `border-inline-start`.
- Avoid hardcoded left/right positioning when the layout should adapt to text direction.
- Use appropriate text direction for mixed Arabic and English content.
- Ensure code blocks, URLs, package names, version numbers, and technical identifiers remain readable in RTL contexts.
- Mirror directional icons only when their meaning is directional.
- Do not mirror logos or non-directional symbols.
- Verify Arabic typography, navigation, alignment, forms, tables, and responsive behavior independently.

## 10. Design-System and Library Integration

When working with shadcn/ui, Radix UI, Tailwind CSS, Motion, Lucide React, React Flow, or other UI libraries:

1. Inspect the installed versions and the existing design system.
2. Map library variables and component variants to VeTwo's canonical tokens.
3. Reuse existing components and utilities where possible.
4. Extend components through supported variants and composition.
5. Avoid duplicate primitive libraries or competing theme systems.
6. Keep third-party defaults from overriding VeTwo's typography, colors, focus states, or component hierarchy.
7. Verify accessibility and RTL behavior after customization.
8. Add dependencies only when they provide a clear, justified benefit.

Third-party design references may inspire interaction patterns or composition. They must not override VeTwo's identity, copy another company's branding, or introduce incompatible license obligations.

## 11. Brand Integrity and Data Accuracy

Visual polish must never come at the expense of technical accuracy.

- Do not invent projects, packages, integrations, scientific results, metrics, GitHub statistics, or operational status.
- Use real project metadata and verified data sources.
- Clearly distinguish real data from illustrative examples and mock demonstrations.
- Preserve project names, package identifiers, URLs, and documented capabilities.
- Do not expose secrets, private metadata, internal credentials, or sensitive operational information in visualizations.
- Ensure that diagrams and dependency graphs represent verified relationships rather than assumptions.
- Use original, appropriately licensed, or in-house-generated imagery and icons.
- Preserve the open-source and developer-oriented character of VeTwo.

## 12. Applying the Guidelines

Before creating or modifying a branded artifact:

1. Read the project's actual design-token files and component configuration.
2. Locate the official logo and existing approved brand assets.
3. Identify the target context: marketing page, dashboard, documentation, diagram, presentation, or another artifact.
4. Apply the approved palette, typography, spacing, and interaction rules.
5. Check responsive behavior, accessibility, and RTL where applicable.
6. Reuse existing project conventions instead of introducing a parallel system.
7. Verify the result against the actual rendered output when browser-testing tools are available.

When reviewing an existing artifact, distinguish genuine brand inconsistencies from intentional contextual variations.

### Final validation checklist

- [ ] Uses VeTwo's identity, not another company's brand.
- [ ] Uses the approved dark palette and semantic colors.
- [ ] Uses Orbitron (English) / PNU (Arabic) local typography, never remote fonts.
- [ ] Preserves the authentic VeTwo logo.
- [ ] Maintains readable contrast and visible focus states.
- [ ] Supports responsive layouts and keyboard navigation.
- [ ] Respects reduced-motion preferences.
- [ ] Supports RTL and Arabic where required.
- [ ] Uses real project information and verified relationships.
- [ ] Reuses the existing design-token system.
- [ ] Avoids unnecessary dependencies and duplicated components.
- [ ] Preserves the project's technical correctness and security.

**The governing principle:** VeTwo's identity is the source of truth. Every library, template, visual effect, and generated artifact must adapt to VeTwo—not the other way around.

