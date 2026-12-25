# Site Motion and Scrolling

## Workflow: SITE_MOTION

### SITE_MOTION_INIT — Initialize browser motion

- **Order:** 1; runs when `SmoothScrollProvider` mounts in the root layout.
- **Implementation:** `components/providers/SmoothScrolling.tsx`, `SmoothScrollProvider`.
- **Input:** browser `prefers-reduced-motion` media query.
- **Operation:** registers GSAP `ScrollTrigger`, creates one Lenis instance, and uses the GSAP ticker to call `lenis.raf(time * 1000)`.
- **Output:** shared Lenis context instance; native touch scrolling remains enabled.
- **Reduced motion:** disables Lenis wheel smoothing and sets GSAP entrance/drawing durations to zero.

### SITE_MOTION_BIND — Bind scroll updates and page motion

- **Order:** 2; depends on `SITE_MOTION_INIT`.
- **Implementation:** `components/providers/SmoothScrolling.tsx`, provider effect.
- **Input:** Lenis `scroll` events and elements marked `.hero-rise`, `.hero-rise-delay`, `.hero-rise-late`, or `.draw-line`.
- **Operation:** Lenis scroll events update ScrollTrigger and toggle the `is-scrolling` body class until 150 ms after scrolling ends. GSAP animates hero elements from 14 px below with opacity zero, and animates `.draw-line` SVG stroke offsets.
- **Scrolling behavior:** Lenis anchors use a 96 px offset. `ScrollTrigger.refresh()` runs after setup.
- **Outputs:** synchronized Lenis/ScrollTrigger scrolling and GSAP-driven hero/SVG entrance motion.

### SITE_MOTION_CLEANUP — Release browser motion resources

- **Order:** 3; runs when the provider unmounts.
- **Implementation:** `components/providers/SmoothScrolling.tsx`, effect cleanup.
- **Operation:** removes ticker and Lenis listeners, destroys Lenis, reverts the GSAP context, clears the timeout, and removes the scrolling class.
- **Failure path:** no domain or data operations occur; motion is client-side presentation only.

### SITE_MOTION_ROUTE_LEAVE — Animate internal route departure

- **Order:** 1 for an intercepted internal route navigation; runs before Next.js changes the route.
- **Implementation:** `components/providers/SmoothScrolling.tsx`, `leavePage`, invoked by `TransitionRouter` from `next-transition-router`.
- **Input:** the current `#main-content` element and the current reduced-motion preference captured at provider initialization.
- **Operation:** GSAP fades the main content and moves it up 10 px over 200 ms, then invokes the router continuation. Under reduced motion, the duration and movement are zero.
- **Output:** current page content is ready to be replaced. The returned cleanup kills the tween if the transition is interrupted.

### SITE_MOTION_ROUTE_ENTER — Animate internal route arrival

- **Order:** 2; runs after the destination route is rendered.
- **Implementation:** `components/providers/SmoothScrolling.tsx`, `enterPage`, invoked by `TransitionRouter`.
- **Input:** the destination `#main-content` element.
- **Operation:** GSAP fades the content in and moves it from 10 px below over 280 ms, then invokes the router continuation. Under reduced motion, the duration and movement are zero.
- **Output:** destination page becomes visible. The returned cleanup kills the tween if interrupted.
- **Navigation behavior:** `TransitionRouter auto` handles internal links; same-page anchors are excluded so Lenis can handle anchor scrolling. Browser back/forward navigation is not animated by the package.

### SITE_MOTION_THEME — Animate the light/dark theme control

- **Order:** runs when `resolvedTheme` changes in the site header and theme toggle.
- **Implementation:** `components/providers/ThemeProvider.tsx`, toggle icon effect.
- **Input:** `next-themes` resolved theme (`light` or `dark`).
- **Operation:** the Sun/Moon icon scales and rotates into its new state over 360 ms when the resolved theme changes.
- **Output:** the toggle icon animates to the corresponding mode. The theme control has no connection to the scroll progress indicator.
- **Failure path:** if the icon is not mounted, the animation effect exits without action. Theme selection still uses the existing `next-themes` setter.
- **Mathematics:** none; `scaleX` is a visual interpolation between theme states, not a domain calculation.

### SITE_MOTION_SCROLL_RULER — Track document scroll progress

- **Order:** initializes when the sticky header mounts and updates with document scroll progress.
- **Implementation:** `components/ruler-scroll-progress.tsx`, `RulerScrollProgress`.
- **Input:** document `scrollYProgress`, document direction (`dir`), and reduced-motion preference.
- **Operation:** Motion's `useScroll` tracks normalized document progress. `useSpring` smooths the value unless reduced motion is requested. The component shows the inset progress line after 2% progress and hides it again at or below 0.5%. A `MutationObserver` updates RTL fill direction.
- **Output:** a full-width progress line overlaid at the sticky header's bottom edge, with accessible `progressbar` values. Absolute positioning keeps it from changing header height. It is independent of the light/dark theme control.
- **Cleanup:** disconnects the direction observer and releases Motion event subscriptions on unmount.
- **Mathematics:** the normalized scroll value is multiplied by 100 for the accessible percentage and clamped to `[0, 100]` for the fill.

## Provenance and validation

This workflow uses no scientific values or data providers. Its inputs are browser preference state, DOM elements, route links, and runtime scroll events. It performs no mathematical calculation. Workflow identifiers above are stable for this behavior documentation. No execution trace or generated educational artifact is claimed for this UI workflow.
