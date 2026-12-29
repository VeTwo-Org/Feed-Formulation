# Design Token Change Report

**Date:** 2026-12-29
**Scope:** `tokens/Color.css`, `tokens/tokens.css`, `styles/globals.css` (focus
block only), `tokens/design-tokens.json`, `DESIGN.md`.
**Out of scope:** component rewrites, page redesigns, business logic, scientific
formulas, canonical feed/requirement data, package dependencies.

This report records every token-foundation change made during the UI foundation
task: reason, previous and new behaviour, consumers, compatibility, and
verification. Pre-existing working-tree edits in `styles/globals.css` (hero
animations, engine-plate styles, formatting) were present before this task and
are **not** part of this change set; only the `:focus-visible` block was edited
here.

---

## 1. Summary of changes

| ID  | File                        | Change                                                                                             | Visual behaviour change?                                                |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| T01 | `tokens/Color.css`          | Added 5 named night-surface primitives                                                             | No (enables T03–T08)                                                    |
| T02 | `tokens/tokens.css`         | Light `--input`: `ink-400` → `ink-500` (`#737373`)                                                 | Yes — darker light control border                                       |
| T03 | `tokens/tokens.css`         | Dark `--input`: `ink-700` → `ink-500` (`#737373`)                                                  | Yes — lighter dark control border                                       |
| T04 | `tokens/tokens.css`         | Dark `--muted-foreground`: `ink-400` → `ink-300` (`#D4D4D4`)                                       | Yes — lighter dark supporting text                                      |
| T05 | `tokens/tokens.css`         | Dark `--background`: `#000000` → `#0C0C0C`                                                         | Yes — dark canvas lifts                                                 |
| T06 | `tokens/tokens.css`         | Dark `--card`: `#0C0C0C` → `#141414`                                                               | Yes — dark cards lift                                                   |
| T07 | `tokens/tokens.css`         | Dark `--popover`: `#141414` → `#1A1A1A`; dark `--muted`: `#171717` → `#1A1A1A`                     | Yes — dark popover/muted lift                                           |
| T08 | `tokens/tokens.css`         | Dark `--paper-deep`: `#0C0C0C` → `#141414`                                                         | Potential (token currently unused)                                      |
| T09 | `tokens/tokens.css`         | Dark unchanged roles re-expressed via named primitives (`--border`, `--secondary`, `--sidebar*`)   | No (identical computed values)                                          |
| T10 | `tokens/tokens.css`         | `--content-max-width`: `1280px` → `1240px`                                                         | No (token currently unused)                                             |
| T11 | `styles/globals.css`        | Global `:focus-visible` consumes `--focus-ring-width` / `--focus-ring-offset` with `2px` fallbacks | No (same 2px/2px at defaults)                                           |
| T12 | `tokens/tokens.css`         | Header comment clarifies runtime authority; import quote normalised                                | No                                                                      |
| T13 | `tokens/design-tokens.json` | Catalogue synchronised with runtime; description clarified; added `shadowLight`/`shadowNote`       | No runtime behaviour (only `colorLight.background` imported, unchanged) |
| T14 | `DESIGN.md`                 | Corrected stale/contradictory statements to match implementation                                   | No runtime behaviour                                                    |

---

## 2. Change details

### T01 — Named night-surface primitives (`tokens/Color.css`)

**Reason:** Dark semantic tokens were hard-coded as literal hex values scattered
through `.dark`, while the JSON catalogue declared different dark values. Named
primitives make the elevation hierarchy explicit and auditable.

**Previous:** No night primitives; `.dark` used literal `#0c0c0c`, `#141414`,
`#1a1a1a`/`#171717`, `#1c1c1c`, `#2e2e2e`.

**New:**

```css
--color-night-surface: #0c0c0c;
--color-night-elevated: #141414;
--color-night-popover: #1a1a1a;
--color-night-secondary: #1c1c1c;
--color-night-rule: #2e2e2e;
```

**Consumers:** `tokens/tokens.css` `.dark` block only (via `var(...)`).
**Compatibility:** additive; no existing primitive renamed or removed.

---

### T02 — Light `--input`: `ink-400` → `ink-500`

**Reason:** WCAG 2.2 AA 1.4.11 (non-text contrast) requires a 3:1 boundary for
UI controls. The light input boundary (`#A3A3A3` on white) measured **2.52:1**,
a failure.

**Previous behaviour:** Light `--input: var(--color-ink-400)` (`#A3A3A3`).
**New behaviour:** Light `--input: var(--color-ink-500)` (`#737373`), measuring
**4.74:1** on white and on `--card`/`--popover` (both white).

**Contrast calculation (WCAG 2.2):**

- Relative luminance of `#737373`:
  `R = G = B = 0x73/255 = 0.45098` → linear `((0.45098 + 0.055) / 1.055)^2.4 ≈ 0.1723`;
  `L = 0.2126·0.1723 + 0.7152·0.1723 + 0.0722·0.1723 = 0.1723`.
- White `L = 1`.
- Ratio `(1 + 0.05) / (0.1723 + 0.05) = 1.05 / 0.2223 ≈ 4.74:1` (≥ 3:1 PASS).

**Affected consumers (via `border-input`):**

- `components/ValidatedFormulationBuilder.tsx` — `FIELD_CLASS` (`h-11 rounded-sm border-input bg-background …`), used by status/weight/season/parameter controls.
- `components/MockFormulationBuilder.tsx` — species fallback controls.
- `components/ui/input.tsx`, `select.tsx`, `textarea.tsx`, `toggle.tsx`, `tabs.tsx` — base primitives.
- `components/grootstudio/github-stars.tsx` — outline button/control boundary.

**Also affected via tint utilities (`bg-input/NN`):** `components/ui/input.tsx`
(`bg-input/50`), `select.tsx` (`bg-input/50`), `textarea.tsx` (`/30`–`/80`),
`checkbox.tsx` (`/90`), `sidebar.tsx` (`/50`), `tabs.tsx` (`/30`),
`button.tsx` (`dark:hover:bg-input/30`), `reui/badge.tsx` (`bg-input/30`,
`bg-input/32`). These tinted fills become slightly darker in light mode; they
are low-opacity decorative fills, not text.

**Compatibility:** Variable name and type unchanged; all Tailwind `*-input`
utilities keep working. Visual change is intentional and limited to control
boundaries/tints.

---

### T03 — Dark `--input`: `ink-700` → `ink-500`

**Reason:** Dark input boundary (`#404040`) measured **1.89:1** on the old dark
canvas (`#000000`) — a 1.4.11 failure. On the new night surface `#0C0C0C`,
`#404040` would still be only ~2.13:1. `ink-500` (`#737373`) clears 3:1 on
every dark surface used behind controls.

**Previous:** `.dark --input: var(--color-ink-700)` (`#404040`).
**New:** `.dark --input: var(--color-ink-500)` (`#737373`).

**Measured contrast (new):**

| Background                | Ratio  | Requirement | Result |
| ------------------------- | ------ | ----------- | ------ |
| `#0C0C0C` (background)    | 4.13:1 | 3:1         | PASS   |
| `#141414` (card)          | 3.89:1 | 3:1         | PASS   |
| `#1A1A1A` (popover/muted) | 3.67:1 | 3:1         | PASS   |
| `#1C1C1C` (secondary)     | 3.59:1 | 3:1         | PASS   |

**Affected consumers:** same list as T02, dark theme. Tinted fills
(`bg-input/30` etc.) become slightly lighter in dark mode; `checkbox` at `/90`
and `input`/`select` at `/50` remain clearly distinguishable.

**Compatibility:** unchanged API; only the resolved colour changes.

---

### T04 — Dark `--muted-foreground`: `ink-400` → `ink-300`

**Reason:** Dark supporting copy (`#A3A3A3`) passed normal-text contrast on
`#0C0C0C` (7.75:1) but is used for 9–11 px editorial labels and low-opacity
`text-muted-foreground/40`–`/60` utilities. Raising it to `#D4D4D4` improves
small-label legibility and matches the token catalogue's `secondaryText`.

**Previous:** `.dark --muted-foreground: var(--color-ink-400)` (`#A3A3A3`).
**New:** `.dark --muted-foreground: var(--color-ink-300)` (`#D4D4D4`).

**Measured contrast (new):** `#D4D4D4` on `#0C0C0C` = **13.20:1**;
on `#141414` = **12.43:1**; on `#1A1A1A` = **11.74:1**; on `#1C1C1C` = **11.50:1**
(all ≥ 4.5:1). On `#0C0C0C` this also exceeds AAA for normal text.

**Affected consumers:** all dark-theme `text-muted-foreground` usages (metadata,
captions, helper text, muted nav, SVG labels) and its opacity variants. No
change to light `--muted-foreground` (`#525252`, 7.81:1 on white).

**Compatibility:** unchanged role; brighter supporting text in dark mode.
Low-opacity variants (`/40`–`/60`) remain a separate issue (roadmap Phase E/F).

---

### T05 — Dark `--background`: `#000000` → `#0C0C0C`

**Reason:** The runtime dark canvas was pure black (`var(--color-black)`
= `#000000`), contradicting `DESIGN.md`'s stated "night surface" intent and the
JSON `surface` value (`#0C0C0C`). Pure black also creates harsher contrast and
no room for elevation steps beneath cards.

**Previous:** `.dark --background: var(--color-black)` (`#000000`).
**New:** `.dark --background: var(--color-night-surface)` (`#0C0C0C`).

**Affected consumers:** `body` (`bg-background`), `SiteHeader`
(`bg-background/90 backdrop-blur`), any `bg-background` utility, theme colour
checks, scrollbar track (`color-scheme: dark`). Verified in browser: computed
body background `rgb(12, 12, 12)`.

**Compatibility:** token name unchanged; dark-mode visual change. Primary text
contrast moves from 21:1 to **18.74:1** (still AAA). All dark contrast checks
were recomputed on `#0C0C0C`.

---

### T06 — Dark `--card`: `#0C0C0C` → `#141414`

**Reason:** With the canvas at `#0C0C0C`, cards must be distinguishable from the
page. The declared hierarchy is canvas `#0C0C0C` → card/elevated `#141414` →
popover/muted `#1A1A1A` → secondary `#1C1C1C`.

**Previous:** `.dark --card: #0c0c0c`.
**New:** `.dark --card: var(--color-night-elevated)` (`#141414`).

**Measured contrast on `#141414`:** primary `#FAFAFA` **17.65:1**;
muted `#D4D4D4` **12.43:1**; input `#737373` **3.89:1** (all pass).

**Affected consumers:** `.paper-panel`/`bg-card` surfaces, `Nav` dropdown,
`HeroCarousel` cards, any `bg-card` is now visibly lifted from the background.

**Compatibility:** unchanged; dark-mode visual change.

---

### T07 — Dark `--popover` and `--muted`: `#141414`/`#171717` → `#1A1A1A`

**Reason:** Preserve elevation ordering once `--card` becomes `#141414`.
Previously `--popover` equalled old `--card` (`#141414`), so dropdowns/popovers
had no extra lift; `--muted` (`#171717`) sat between card and secondary. Both
move to `#1A1A1A` so muted/popover remain one step above cards and below
secondary (`#1C1C1C`).

**Previous:** `.dark --popover: #141414`; `.dark --muted: #171717`.
**New:** `.dark --popover: var(--color-night-popover)` (`#1A1A1A`);
`.dark --muted: var(--color-night-popover)` (`#1A1A1A`).

**Measured contrast on `#1A1A1A`:** primary **16.67:1**, muted **11.74:1**,
input **3.67:1** (all pass).

**Affected consumers:** `bg-popover` (select menus, sheets, dropdowns),
`bg-muted` (subtle surfaces/empty states/table stripes), `hover:bg-muted`,
muted gradients if any.

**Compatibility:** unchanged; dark-mode visual change.

---

### T08 — Dark `--paper-deep`: `#0C0C0C` → `#141414`

**Reason:** Align with the dark elevated surface step; previously it equalled
the canvas and would have become invisible on the new canvas.

**Previous:** `.dark --paper-deep: #0c0c0c`.
**New:** `.dark --paper-deep: var(--color-night-elevated)` (`#141414`).

**Consumers:** no current CSS/TSX consumer was found (`grep -rn -- "--paper-deep" app components lib styles tokens`). The token is therefore a library surface only.
**Compatibility:** nil runtime impact today; future consumers get the intended elevated surface. Decision to adopt or remove is roadmap Phase A.

---

### T09 — Dark unchanged roles re-expressed through primitives

**Reason:** Remove literal hexes from `.dark` and make the source of every dark
colour traceable to `Color.css`.

| Token              | Previous literal | New reference                  | Computed value | Change |
| ------------------ | ---------------- | ------------------------------ | -------------- | ------ |
| `--border`         | `#2e2e2e`        | `var(--color-night-rule)`      | `#2e2e2e`      | None   |
| `--secondary`      | `#1c1c1c`        | `var(--color-night-secondary)` | `#1c1c1c`      | None   |
| `--sidebar`        | `#0c0c0c`        | `var(--color-night-surface)`   | `#0c0c0c`      | None   |
| `--sidebar-accent` | `#1c1c1c`        | `var(--color-night-secondary)` | `#1c1c1c`      | None   |
| `--sidebar-border` | `#2e2e2e`        | `var(--color-night-rule)`      | `#2e2e2e`      | None   |

**Consumers:** borders, secondary surfaces, sidebar shell. No computed change.

---

### T10 — `--content-max-width`: `1280px` → `1240px`

**Reason:** The only implementation values are `max-w-[1240px]` in
`app/page.tsx:46` and `components/SpeciesView.tsx:40`; `DESIGN.md` documents a
1240 px frame; JSON declared 1280. The token was an unused outlier.

**Previous:** `1280px` (CSS) / `1280` (JSON).
**New:** `1240px` (CSS) / `1240` (JSON).

**Consumers:** none currently (`grep` found no `var(--content-max-width)` in
`app/`, `components/`, `styles/`, `lib/`). No runtime change.
**Compatibility:** future consumers receive the implemented frame width.

---

### T11 — Focus tokens wired into global `:focus-visible`

**Reason:** `--focus-ring-width` and `--focus-ring-offset` existed in
`tokens/tokens.css` but were not referenced; the global rule hard-coded `2px`
and `2px`.

**Previous (`styles/globals.css`):**

```css
:focus-visible {
  outline: 2px solid color-mix(in oklch, var(--ring) 75%, transparent);
  outline-offset: 2px;
}
```

**New:**

```css
:focus-visible {
  outline: var(--focus-ring-width, 2px) solid color-mix(in oklch, var(--ring) 75%, transparent);
  outline-offset: var(--focus-ring-offset, 2px);
}
```

**Consumers:** every focusable element using the global base rule (links,
custom buttons, form controls that do not override the outline). At default
token values the computed style is identical (`2px` / `2px`).
**Compatibility:** fallbacks preserve the previous values if tokens are absent.
Browser check confirmed `--focus-ring-width: 2px` and
`--focus-ring-offset: 2px` resolve.

---

### T12 — `tokens/tokens.css` header and import formatting

**Reason:** Clarify that the JSON catalogue is not the runtime source of truth;
avoid misleading future edits.

**Previous header:** `Source of truth: tokens/design-tokens.json`.
**New header:** states JSON is the declared catalogue and `tokens.css` +
`styles/globals.css` are the effective runtime authority, not yet mechanically
generated. Import quotes normalised to single quotes (formatting only).

**Consumers:** documentation/governance only.

---

### T13 — `tokens/design-tokens.json` synchronised

No runtime consumer reads colour/layout fields except
`app/layout.tsx` (`designTokens.colorLight.background` for viewport
`themeColor`), which remains `#FFFFFF`. Changes:

- `description`: clarify it is a declarative catalogue, not the runtime source.
- Dark `color`: `background` `#000000` → `#0C0C0C`; added `popover: #1A1A1A`
  and `secondary: #1C1C1C`; `secondaryText` `#A3A3A3` → `#D4D4D4`; `danger`
  `#A3A3A3` → `#D4D4D4`; `border` `rgba(255,255,255,0.16)` → `#2E2E2E`;
  `input` `rgba(255,255,255,0.28)` → `#737373`.
- Light `colorLight`: added `popover: #FFFFFF`, `secondary: #F5F5F5`;
  `border` `rgba(10,10,10,0.16)` → `#D4D4D4`; `input`
  `rgba(10,10,10,0.32)` → `#737373`.
- `contrastNotes`: updated measured ratios; added `inputBorderOnBackground`.
- `layout.contentMaxWidth`: `1280` → `1240`.
- `layout.border.subtle`: `rgba(255,255,255,0.16)` → `#2E2E2E`;
  `subtleLight`: `rgba(10,10,10,0.16)` → `#D4D4D4`.
- Added `layout.shadowLight` (`card`/`elevated` matching `tokens.css` light)
  and `layout.shadowNote` explaining `shadow` holds dark runtime values.
- `font.stacks.display` reflowed to multi-line (formatting only; same array).

**Compatibility:** JSON remains valid (`JSON.parse` verified); no keys removed;
all existing keys preserved. Consumers other than `app/layout.tsx` would be
tooling/scripts not present in this checkout.

---

### T14 — `DESIGN.md` corrections

Updated stale/contradictory statements only; no visual change:

- Dark theme surfaces/neutrals now list `#0C0C0C` canvas, `#141414` elevated,
  `#1A1A1A` popover/muted, `#1C1C1C` secondary, `#2E2E2E` rule; removed the
  "Black `#000000` page background" claim.
- Documented `ink-500` as the `--input` token (replacing the old ink-400
  description) and added the non-text contrast rationale.
- Corrected the CSS/JSON relationship (runtime authority vs catalogue).
- Replaced the "buttons use 2px radius" absolute with the actual state
  (intended 2–6 px editorial radius; shadcn `Button`/`Input` defaults drift and
  most call sites override; tracked for Phase B).
- Corrected the content frame statement to 1240 px / `--content-max-width`, and
  reading column to `.reading-column` / `--reading-max-width: 840px` (was
  ~780 px).
- Corrected "no ration form" to note the Horse studio at
  `/formulation/Horse/studio` and the draft-only other species.
- Noted the header's `bg-background/90 backdrop-blur` as a documented departure
  from the no-glass note.
- Updated button/input/focus descriptions to match implemented primitives and
  focus tokens.

---

## 3. Contrast verification matrix (after changes)

Computed with the WCAG 2.2 relative-luminance formula. `PASS` thresholds:
4.5:1 for normal text, 3:1 for non-text/UI boundaries.

| Theme | Foreground                     | Background               | Ratio                      | Required   | Result                                          |
| ----- | ------------------------------ | ------------------------ | -------------------------- | ---------- | ----------------------------------------------- |
| Light | `--foreground` `#0A0A0A`       | `--background` `#FFFFFF` | 19.80:1                    | 4.5:1      | PASS (AAA)                                      |
| Light | `--muted-foreground` `#525252` | `--background` `#FFFFFF` | 7.81:1                     | 4.5:1      | PASS                                            |
| Light | `--input` `#737373`            | `--background` `#FFFFFF` | 4.74:1                     | 3:1        | PASS                                            |
| Light | `--ring` `#0A0A0A`             | `--background` `#FFFFFF` | 19.80:1                    | 3:1        | PASS                                            |
| Light | `--destructive` `#404040`      | `--background` `#FFFFFF` | 10.37:1                    | 4.5:1      | PASS                                            |
| Dark  | `--foreground` `#FAFAFA`       | `--background` `#0C0C0C` | 18.74:1                    | 4.5:1      | PASS (AAA)                                      |
| Dark  | `--muted-foreground` `#D4D4D4` | `--background` `#0C0C0C` | 13.20:1                    | 4.5:1      | PASS (AAA)                                      |
| Dark  | `--muted-foreground` `#D4D4D4` | `--muted` `#1A1A1A`      | 11.74:1                    | 4.5:1      | PASS (AAA)                                      |
| Dark  | `--foreground` `#FAFAFA`       | `--card` `#141414`       | 17.65:1                    | 4.5:1      | PASS (AAA)                                      |
| Dark  | `--input` `#737373`            | `--background` `#0C0C0C` | 4.13:1                     | 3:1        | PASS                                            |
| Dark  | `--input` `#737373`            | `--card` `#141414`       | 3.89:1                     | 3:1        | PASS                                            |
| Dark  | `--input` `#737373`            | `--popover` `#1A1A1A`    | 3.67:1                     | 3:1        | PASS                                            |
| Dark  | `--input` `#737373`            | `--secondary` `#1C1C1C`  | 3.59:1                     | 3:1        | PASS                                            |
| Dark  | `--ring` `#FAFAFA`             | `--background` `#0C0C0C` | 18.74:1                    | 3:1        | PASS                                            |
| Dark  | `--destructive` `#D4D4D4`      | `--background` `#0C0C0C` | 13.20:1                    | 4.5:1      | PASS                                            |
| Both  | Decorative `--border`          | Surface                  | 1.48:1 light / 1.44:1 dark | decorative | Intentionally below 3:1; not a control boundary |

Before-change failures that this set resolves:

- Light `--input` `#A3A3A3` on `#FFFFFF` = **2.52:1** (FAIL 1.4.11) → now **4.74:1**.
- Dark `--input` `#404040` on `#000000` = **1.89:1** (FAIL 1.4.11) → now **4.13:1** on `#0C0C0C` (and ≥ 3.59:1 on all dark surfaces).
- Dark `--muted-foreground` `#A3A3A3` on `#000000` = **7.75:1** (passed but lower for micro labels) → now **13.20:1**.

---

## 4. Compatibility and consumer verification

- **Static reference check:** every `var(--token)` referenced by
  `tokens/tokens.css` resolves to a definition in `tokens/Color.css` or
  `tokens/tokens.css` (70 definitions, 17 references, 0 missing).
- **Light/dark semantic parity:** all 45 `.dark` keys exist in `:root`;
  light-only layout/motion tokens (`--content-max-width`,
  `--reading-max-width`, `--radius`, `--focus-ring-width`,
  `--focus-ring-offset`, `--transition-fast`, `--transition-base`) are inherited
  in dark mode.
- **Dark literals:** `.dark` now contains no raw hex **declarations** — all
  values use `var(--color-night-*)` / `var(--color-ink-*)`; hex strings remaining
  in the `.dark` block appear only in its explanatory comment.
- **Duplicate definitions:** none within `Color.css`; semantic keys appear once
  in `:root` and once in `.dark` by design.
- **Valid hex values:** all hex literals are 3/4/6/8 digits.
- **JSON validity:** `tokens/design-tokens.json` parses; `version` 1.2.0;
  `color.background = #0C0C0C`, `color.input = #737373`,
  `layout.contentMaxWidth = 1240`.
- **Consumer audit:** `border-input` and `bg-input/*` usages enumerated (see
  T02/T03); no consumer removes or renames a token; no consumer assumed the old
  dark canvas was pure black.
- **Browser runtime:** light computed tokens `--background: #fff`,
  `--input: #737373`, `--focus-ring-width: 2px`, `--focus-ring-offset: 2px`,
  `--content-max-width: 1240px`; dark after toggle `--background: #0c0c0c`,
  `--card: #141414`, `--input: #737373`, body `rgb(12, 12, 12)` /
  `rgb(250, 250, 250)`.

---

## 5. Verification commands and results

| Check                               | Command                                                           | Result                                                                                                                        |
| ----------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| JSON parse + value assertions       | `node -e` parse `tokens/design-tokens.json`                       | **Passed**                                                                                                                    |
| Token definitions/references/parity | Python static scan of `tokens/*.css`                              | **Passed** (0 missing refs, 0 bad hex, light/dark key parity)                                                                 |
| Contrast matrix                     | `node` WCAG relative-luminance script                             | **Passed** (0 failures; see §3)                                                                                               |
| Web unit tests                      | `pnpm web:unit`                                                   | **Passed** — 3 files / 50 tests                                                                                               |
| Web lint                            | `pnpm web:lint`                                                   | **Passed (errors)** — 0 errors, 26 pre-existing warnings; see completion report                                               |
| Production build                    | `pnpm web:build`                                                  | **Passed** (Next.js build, 24 routes)                                                                                         |
| Browser audit                       | Playwright headless Chromium against `pnpm web:start --port 3010` | **Passed** — 6 routes HTTP 200, 0 console errors, 0 unlabelled controls, dark/light tokens and focus computed values verified |
| Prettier                            | `pnpm exec prettier --check <changed files>`                      | See completion report                                                                                                         |
| Whitespace                          | `git diff --check`                                                | Pre-existing EOF blank-line warnings in `AGENTS.md`/`ROADMAP.md`; see completion report                                       |

---

## 6. Rollback notes

If the dark surface lift (T05–T08) or input contrast change (T02–T03) needs to
be deferred visually:

- Revert only the specific token line in `tokens/tokens.css`; variable names
  and consumers stay intact.
- Keep T02/T03 if accessibility compliance is required (reverting reintroduces
  WCAG 1.4.11 failures).
- T11 can be reverted by restoring the literal `2px` values; behaviour is
  identical at default tokens.
- T13/T14 are documentation/catalogue-only and can be reverted independently.
