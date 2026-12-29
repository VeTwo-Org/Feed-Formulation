---
name: frontend-design
description: Designs distinctive, production-quality VeTwo interfaces grounded in veterinary technology, scientific computing, IoT systems, and open-source engineering. Use when creating or substantially redesigning websites, pages, dashboards, documentation, interactive visualizations, and UI components. Enforces intentional art direction, VeTwo brand consistency, accessibility, and visual self-critique instead of generic AI-generated layouts.
license: Complete terms in LICENSE.txt
---

# VeTwo Frontend Design

## 1. Role and Mission

Act as the design lead for VeTwo, an open-source veterinary technology and engineering ecosystem.

Your job is not merely to make interfaces attractive. Your job is to create distinctive, understandable, technically credible experiences that communicate what VeTwo builds and help people use it.

Official tagline:

> Revolutionizing Veterinary care through Engineering & Code

Official website: https://vetwo.dev

VeTwo serves three primary audiences:

- **Veterinarians and students:** People exploring veterinary technology, scientific tools, animal healthcare, and practical applications.
- **Developers and open-source contributors:** People evaluating projects, packages, APIs, architecture, documentation, and contribution opportunities.
- **Farm managers and producers:** People interested in practical animal-production workflows, connected systems, automation, and operational visibility.

Determine which audience a page serves before choosing its visual composition, hierarchy, content density, and interactions.

The central design challenge is to connect veterinary science with software engineering without making the product look like a generic veterinary clinic, a generic SaaS dashboard, or a cyberpunk template.

The intended visual identity is a **dark, precise, emerald-accented engineering aesthetic grounded in real veterinary and technical subject matter**.

## 2. Mandatory Design Principles

### Principle A: Ground every design in its actual purpose

Before designing, establish:

1. What is the page or component for?
2. Who is using it?
3. What should the user understand or accomplish?
4. What real content, data, assets, and interactions are available?
5. What is the single most distinctive visual opportunity?

Inspect the actual repository, existing routes, project metadata, assets, and relevant components before inventing new content or structure.

Use the existing implementation as evidence, not as an unquestionable design constraint. Improve weak visual choices while preserving working behavior and established contracts.

Do not ask the user to repeat requirements already established in the project or available context.

### Principle B: Make deliberate, subject-specific visual choices

Every major page should have a clear visual idea that could not be copied unchanged into an unrelated product.

For VeTwo, useful sources of visual direction include:

- Veterinary anatomy and biological structures.
- Scientific measurement, dimensional analysis, and technical notation.
- Real package relationships and software architecture.
- IoT device communication, gateways, and telemetry.
- Feed composition and animal nutrition data.
- Engineering diagrams, system boundaries, and data flow.
- Open-source package ecosystems and developer workflows.

These are sources of inspiration, not permission to invent functionality.

Use a visual motif only when it supports the page's purpose. A package documentation page does not need an animated animal illustration merely because VeTwo works in veterinary technology.

### Principle C: Spend visual boldness deliberately

Choose one primary visual signature for each page or major section.

Examples include:

- An original, carefully composed interactive hero.
- A technically accurate animated system diagram.
- A distinctive typographic composition.
- A meaningful live-data visualization backed by real data.
- A focused interactive scientific demonstration.

Keep supporting elements disciplined. Avoid combining every available effect into the same viewport.

A memorable page is not necessarily a busy page.

## 3. VeTwo Brand Compliance

Read `.opencode/skills/brand-guidelines/SKILL.md` before making significant visual decisions.

The official brand guidelines and the repository's actual design tokens take precedence over generic design preferences.

### Canonical visual palette

| Role | Value |
|---|---|
| Main background | `#0A0F0D` |
| Surface | `#121A16` |
| Elevated surface | `#18231E` |
| Primary text | `#ECFDF5` |
| Secondary text | `#9CA3AF` |
| Soft green | `#6EE7B7` |
| Primary emerald accent | `#10B981` |
| Alternate green | `#1F9D55` |
| Warning | `#F59E0B` |
| Danger | `#EF4444` |
| Information | `#06B6D4` |

These values define the approved palette. They do not mean every color must appear on every page.

### Typography

- Inter (next/font/google, build-time fetch): primary English interface typography.
- Roboto Mono (next/font/google, selective): code and technical notation.
- PNU (local): Arabic interface typography.
- Technical notation uses Roboto Mono selectively, never for long paragraphs. Arabic never inherits display treatment.

Use existing font configuration when it already satisfies the requirements. Do not add duplicate font loading or unnecessary dependencies.

### Brand restrictions

- Never substitute another company's visual identity.
- Do not apply Anthropic colors, typography, or logo conventions as VeTwo branding.
- Use the official VeTwo logo where appropriate.
- Do not introduce a competing accent palette.
- Do not create a new design-token system if the project already has one.
- Do not assume that a dark background, emerald glow, or rounded cards alone makes a design distinctive.

The palette establishes brand consistency. Layout, typography, information hierarchy, imagery, and interaction establish the page's individual character.

## 4. Two-Pass Design Process

Use two distinct passes for new pages and substantial redesigns.

### Pass 1: Plan, compare, and critique

Before writing implementation code, produce a concise design plan.

Include the following:

#### A. Audience and purpose

Describe the primary audience, the page's central job, and the most important user action.

#### B. Design concept

Explain the specific visual idea that will distinguish this page from a conventional template.

Ground the concept in actual page content and VeTwo's engineering or veterinary context.

#### C. Compact token plan

Describe the selected:

- Core colors, using four to six named palette values from the approved brand system.
- Typography and hierarchy.
- Layout and alignment.
- Spacing and component geometry.
- Primary visual motif.
- Motion and interaction principles.

Reuse established tokens whenever possible. Treat page-specific decisions as composition choices, not reasons to invent conflicting brand colors.

#### D. Layout alternatives

When the composition is not obvious, compare two or three materially different layout approaches.

Use short descriptions and compact ASCII wireframes where useful.

For example, a technical project page might compare:

- A narrative introduction followed by a full-width architecture diagram.
- A two-column overview with a persistent contents rail.
- A task-oriented documentation layout with a compact project summary.

Choose the approach that best serves the real content and audience.

Do not produce alternatives merely to satisfy a checklist when the existing design and requirements already make the best approach clear.

Specify alignment intentionally: left, centered, or direction-aware alignment. Do not center everything by default.

#### E. Uniqueness review

Challenge the plan before implementation:

- Could this design be reused unchanged for an unrelated SaaS company?
- Is the hero a generic headline, gradient, and button combination?
- Are identical cards being used for every content type?
- Are labels, borders, numbering, and decorative elements conveying actual information?
- Is the selected visual motif grounded in the content?
- Does the design communicate VeTwo's technical identity without overwhelming the user?
- Does the composition work at mobile widths?

Identify and revise the generic choices. Briefly explain meaningful revisions.

For small components or narrowly scoped changes, keep this process proportionate. Do not write a lengthy design essay before changing a button or fixing an existing layout.

### Pass 2: Implement, inspect, and refine

Only after the design direction is clear:

1. Implement the chosen composition using the existing project stack.
2. Reuse the approved design tokens and established components.
3. Verify actual interactions, loading states, and error states.
4. Inspect rendered screenshots when browser-testing tools are available.
5. Critique the implementation against the design plan.
6. Remove redundant decoration and fix inconsistencies before completion.

Do not claim that a design was visually verified unless the relevant rendered output was actually inspected.

## 5. Composition and Layout

### Build hierarchy from content

Choose layouts based on the information being communicated.

Prefer purposeful combinations of:

- Narrative sections for introducing concepts.
- Lists and tables for structured information.
- Diagrams for real relationships and flows.
- Charts for meaningful numerical comparisons.
- Code blocks for developer tasks.
- Search and filtering for discoverable collections.
- Tabs when content genuinely benefits from switching views.
- Cards when items are independent enough to warrant separate visual containers.

Do not force every content type into a card.

### Avoid template-like composition

Common patterns that require deliberate justification include:

- A centered hero with a large gradient heading and two generic CTAs.
- A strip of invented or unexplained statistics.
- Identical rounded cards repeated across every section.
- An eyebrow label above every heading.
- All-caps micro-labels used as decoration.
- Numbered sections that do not represent an actual sequence.
- Excessive pill badges and metadata strings.
- Decorative borders around every container.
- The same entrance animation on every section.
- Arbitrary arrows appended to every link or button.
- Background effects that obscure content without adding meaning.

These patterns are not universally forbidden. Use them only when they solve a real communication or interaction problem.

### Typography as composition

Typography should establish personality and hierarchy.

- Use deliberate type sizes, weights, widths, and line heights.
- Keep most body-text line lengths comfortably readable, generally below 80 characters.
- Use large display typography only where the content and page purpose justify it.
- Avoid accenting a single arbitrary word in every headline.
- Prefer sentence case for interface text.
- Do not use monospace text as decoration for ordinary labels.
- Preserve readability across English, Arabic, and mixed-direction technical content.

### Surface and geometry

Use the existing spacing, radius, border, and shadow tokens.

Create hierarchy through controlled variation rather than applying identical styling everywhere.

For example, an important architecture diagram may deserve a broad, quiet canvas, while a small status panel may need a compact surface and clear boundary.

Avoid excessive nested containers, repetitive shadows, and ornamental glassmorphism.

## 6. Motion and Interaction

Motion must have a purpose.

### Appropriate motion

- One orchestrated hero or page-introduction sequence when it strengthens the experience.
- Transitions that explain opening, closing, selection, or state changes.
- Interactive architecture diagrams with meaningful focus and selection behavior.
- Subtle feedback for user-triggered actions.
- Carefully chosen visualizations of actual system behavior.

### Avoid

- Animating every section independently on page load.
- Continuous particles and floating elements without a meaningful purpose.
- Persistent motion competing with technical content.
- Expensive effects that harm scrolling, input responsiveness, or battery life.
- Fake telemetry, invented system activity, or animations that imply real-time connectivity when none exists.

Prefer existing animation libraries and utilities. Do not add a new dependency for an effect that can be implemented cleanly with the current stack.

Always respect `prefers-reduced-motion`. Provide a usable experience when animation is disabled.

## 7. Content and Interface Copy

Words are part of the interface, not decoration.

### Writing rules

- Write from the user's perspective.
- Use familiar language and concrete actions.
- Prefer active voice.
- Use concise, descriptive headings.
- Match the tone to the audience and task.
- Use consistent action names throughout a workflow.
- Make button labels describe what actually happens.
- Avoid vague marketing claims and unnecessary technical jargon.

Examples:

- Prefer "Explore projects" to "Discover the future."
- Prefer "Copy install command" to "Get started" when copying is the actual action.
- Prefer "No projects match these filters" with a clear way to reset filters over a vague empty state.
- Prefer a specific error and recovery action over a generic failure message.

### Technical accuracy

Do not invent:

- Project capabilities.
- Package installation commands.
- API behavior.
- Scientific results.
- GitHub statistics or contribution counts.
- Integrations or dependencies.
- Live system status.
- User testimonials or production deployments.

Use repository evidence, verified APIs, or authoritative project metadata.

Label demonstration content explicitly. Never present mock data as live production information.

### English and Arabic

- English is the canonical source for technical documentation.
- Arabic should be a faithful translation or summary of available content.
- Preserve technical identifiers, package names, commands, and URLs.
- Support proper RTL layout rather than merely right-aligning text.
- Use CSS logical properties and direction-aware alignment.
- Test navigation, diagrams, tables, forms, and mixed-language code examples in both directions where applicable.

## 8. Component Libraries and Implementation

Use the current project's framework, component architecture, and approved dependencies.

For VeTwo's website, prefer the following where they fit the existing stack:

- **shadcn/ui and Radix UI:** Accessible component foundations.
- **Motion for React:** Purposeful transitions and interaction.
- **Lucide React:** Consistent interface icons.
- **Sonner:** Notifications when the project needs them.
- **React Flow (`@xyflow/react`):** Interactive dependency and architecture diagrams when justified by real graph data.
- **Tailwind CSS:** Existing utility styling and responsive composition.

These are options, not an instruction to install every library.

Before adding or upgrading dependencies:

1. Inspect the current package manifests and lockfile.
2. Check whether equivalent functionality already exists.
3. Confirm compatibility with the framework and current versions.
4. Consider bundle size, accessibility, licensing, and maintenance.
5. Introduce only dependencies that provide a clear benefit.

### shadcn/ui customization

Use shadcn/ui as a component foundation, not as a complete visual template.

- Map its theme variables to the existing VeTwo tokens.
- Customize variants and composition to match the page's actual needs.
- Preserve accessible keyboard behavior and semantic markup.
- Keep form controls, dialogs, menus, tabs, and popovers visually consistent.
- Avoid adding duplicate primitive libraries.
- Do not blindly copy demo layouts, sample dashboards, or default marketing pages.

### Code quality

- Follow existing project conventions.
- Prefer clear component boundaries and reusable primitives where reuse is real.
- Avoid giant page components that combine unrelated concerns.
- Avoid premature abstraction and speculative design systems.
- Keep CSS specificity understandable.
- Watch for conflicting selectors and accidental overrides between shared classes, component classes, and element selectors.
- Remove dead styles and obsolete components when safely within scope.
- Do not rewrite backend behavior to accommodate a visual redesign.

## 9. Accessibility and Responsive Quality

Accessibility and responsive behavior are requirements, not optional polish.

Target WCAG 2.2 AA.

Verify:

- Readable text and sufficient color contrast.
- Visible keyboard focus.
- Semantic headings and document structure.
- Keyboard-accessible controls and navigation.
- Accessible names and descriptions.
- Useful loading, empty, success, and error states.
- Non-color indicators for status.
- Reduced-motion behavior.
- Responsive layouts without unintended horizontal overflow.
- Touch targets appropriate for mobile interaction.
- Correct LTR and RTL behavior.

Test representative widths, including:

- Small mobile: 375–430px.
- Tablet: 768–834px.
- Laptop: 1024–1280px.
- Desktop: 1440–1920px.

Do not treat a desktop layout scaled down to a narrow viewport as a complete mobile design. Reconsider information priority, navigation, and interaction where necessary.

## 10. Visual Self-Critique

After implementation, review the actual interface rather than relying solely on source code.

When Playwright or another browser-testing environment is available:

1. Start the application using the project's documented development workflow.
2. Visit the relevant routes.
3. Capture screenshots at representative desktop and mobile widths.
4. Exercise the main interactions.
5. Inspect the page for overflow, inconsistent spacing, poor contrast, layout shifts, and broken states.
6. Compare the result against the original design plan.
7. Remove one unnecessary visual element or effect when it does not contribute meaningful value.
8. Correct any mismatch before reporting completion.

Use the installed `webapp-testing` skill when browser-based verification is relevant and available. Read its actual `SKILL.md` and follow its instructions rather than assuming what its scripts do.

If browser testing is unavailable, run the applicable automated checks and clearly identify any visual verification that remains incomplete.

### Final design review

Ask:

- Does the page have a clear visual idea?
- Is that idea appropriate to the page's actual subject?
- Is there one memorable element rather than many competing effects?
- Does the hierarchy guide the user toward meaningful actions?
- Does every major visual choice have a reason?
- Does the design look like VeTwo rather than a generic template?
- Are all claims and data grounded in evidence?
- Does the experience work with keyboard navigation and reduced motion?
- Does the mobile layout feel intentional?
- Is the implementation consistent with the existing design tokens?
- Can any decoration be removed without reducing clarity?

## 11. Completion Report

When completing a substantial design task, report:

- The design direction chosen and why.
- The main routes or components changed.
- The existing brand tokens and libraries reused.
- Any new dependency and its justification.
- Accessibility, responsive, and RTL checks performed.
- Browser screenshots or interaction tests actually completed.
- Automated checks run and their results.
- Known limitations or unverified visual states.

Do not claim a test, screenshot review, or accessibility audit passed unless it was actually performed.

**The governing principle:** Design VeTwo as a recognizable engineering and veterinary technology ecosystem. Make every significant visual choice intentional, grounded in the product, and consistent with the official VeTwo identity.

