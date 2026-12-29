# Token Governance Decision Record (Roadmap Phase A)

**Date:** 2026-12-29
**Status:** Accepted — implemented
**Scope:** Token source-of-truth flow, fate of `packages/design-tokens/`, dead-token
decisions, `.paper-panel` shadow consumption, and automated token validation.
**Related:** [`design-modernization-roadmap.md`](design-modernization-roadmap.md)
(Phase A), [`design-system.md`](design-system.md),
[`design-token-change-report.md`](design-token-change-report.md),
[`ui-audit-report.md`](ui-audit-report.md) findings F1/F8.

No colour value, scientific calculation, canonical data, component API, or solver
behaviour was changed by this decision. The pre-existing dirty working tree was
preserved; no commit/stage/merge/push was performed.

---

## 1. Decision summary

| Question                                           | Decision                                                                                                                                                                                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Restore or retire `packages/design-tokens/`?       | **Retire.** The package stays deleted; the repository keeps a root-level validator (`scripts/tokens/`) instead of resurrecting the workspace package.                                                                                                   |
| Source-of-truth flow                               | `tokens/Color.css` primitives → `tokens/tokens.css` runtime semantic tokens → `styles/globals.css` Tailwind mapping → `app/` + `components/`. `tokens/design-tokens.json` is a **declarative catalogue** validated against the runtime CSS.             |
| `tokens/design-tokens.json` vs `tokens/tokens.css` | Mechanically enforced consistency: `pnpm tokens:check` fails when the JSON colour/layout/shadow/focus catalogue drifts from the runtime CSS, contains duplicate keys, or contains invalid hex.                                                          |
| Dead tokens                                        | Removed `--paper-deep`, `--ink-soft`, `--overlay`, `--transition-fast`, `--transition-base` (zero consumers). Adopted `--content-max-width` at its call sites. Kept already-consumed `--reading-max-width`, `--radius`, `--focus-ring-*`, `--shadow-*`. |
| `.paper-panel` shadow                              | Consumes `var(--shadow-card), var(--shadow-elevated)` instead of a hard-coded `color-mix` shadow.                                                                                                                                                       |
| Stale `docs/design-tokens/*`                       | Marked historical/superseded with banners pointing to [`design-system.md`](design-system.md); `docs/design-tokens/README.md` indexes their status.                                                                                                      |
| CI gate                                            | `pnpm tokens:check` (validator) and `pnpm tokens:test` (unit tests) run first in `verify:domain`, which `pnpm ci` already invokes. Existing `web:*` scripts are unchanged.                                                                              |

---

## 2. Retirement of `packages/design-tokens/`

### Evidence

- `packages/design-tokens/` is deleted in the pre-existing working tree; the last
  commit touching it is `017d8d1` (2026-12-25, "Solver Packages Optimization finish").
  The deletion is an intentional working-tree change by the repository owner and was
  not staged, committed, or reverted here.
- No runtime or workspace consumer imports `@vetwo/design-tokens`. The only runtime
  import from token files is `app/layout.tsx`, which reads
  `tokens/design-tokens.json` (`colorLight.background`, `#FFFFFF`) for
  `viewport.themeColor`.
- The historical package validator/schema (`primitives`, `themes`,
  `legacyMetadata`, `statusAccessibility`) no longer matches the current token
  document (`color`, `colorLight`, `contrastNotes`, `font`, `layout`). Restoring it
  would require a new generator/package and would re-introduce a second package
  surface for a single-app website.
- The roadmap explicitly required checking owner intent before restoring anything
  from git history.

### Rationale

The website is the only consumer. A root validator script is simpler, has no new
package/build surface, and can validate the real runtime authority (`tokens/tokens.css`

- `styles/globals.css`) directly while checking that the declarative JSON catalogue
  has not drifted. `packages/design-tokens/` remains retired; its historical documents
  are preserved as history, not as active instructions.

---

## 3. Authoritative token flow

```text
tokens/Color.css        raw primitives (neutral ink scale + night surfaces)
        │
        ▼
tokens/tokens.css       semantic CSS custom properties (:root + .dark)
        │
        ▼
styles/globals.css      Tailwind CSS v4 @theme inline mapping + base layer
        │
        ▼
app/ + components/      Tailwind utilities and component styles
```

- **Runtime authority:** `tokens/tokens.css` (delegating primitives to
  `tokens/Color.css`) plus `styles/globals.css`.
- **Declarative catalogue:** `tokens/design-tokens.json` documents colour, layout,
  shadows, focus, font stacks and contrast notes. It never overrides runtime CSS.
  `colorLight.background` remains the only JSON value imported at runtime
  (`#FFFFFF`, unchanged).
- **Enforcement:** `pnpm tokens:check` validates the catalogue against the runtime
  CSS values in both themes. A drift fails CI.

---

## 4. Dead-token decisions (full consumer audit)

Audited tracked runtime files (`app/`, `components/`, `lib/`, `styles/`, `tokens/`)
for CSS-variable and literal call-site usage.

| Token                                       | Previous use                                                                                    | Decision                     | Reason / change                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--paper-deep`                              | None                                                                                            | **Removed** (root + `.dark`) | Zero consumers; unused recessed-surface alias that duplicated `--muted`/`--card`.                                                                                                                                                                                                                                                            |
| `--ink-soft`                                | None                                                                                            | **Removed** (root + `.dark`) | Zero consumers; alias duplicated `--foreground`/`--muted-foreground`.                                                                                                                                                                                                                                                                        |
| `--overlay`                                 | None                                                                                            | **Removed** (root + `.dark`) | Zero consumers; Radix overlays use their own utilities.                                                                                                                                                                                                                                                                                      |
| `--transition-fast`                         | None                                                                                            | **Removed**                  | Zero consumers; motion uses Tailwind/easing utilities and component CSS.                                                                                                                                                                                                                                                                     |
| `--transition-base`                         | None                                                                                            | **Removed**                  | Zero consumers; same reason.                                                                                                                                                                                                                                                                                                                 |
| `--content-max-width`                       | Zero CSS `var()` consumers; frame hard-coded as `max-w-[1240px]` in 8 call sites                | **Adopted**                  | Replaced all `max-w-[1240px]` call sites with `max-w-[var(--content-max-width)]` (`app/page.tsx`, `app/learn/page.tsx`, `components/SiteHeader.tsx`, `components/FormulationStudioPage.tsx`, `components/SpeciesView.tsx`, `components/FormulationStartPage.tsx` ×2, `components/SiteFooter.tsx`). Value remains `1240px`; no visual change. |
| `--reading-max-width`                       | `styles/globals.css` `.reading-column`                                                          | **Kept**                     | Referenced.                                                                                                                                                                                                                                                                                                                                  |
| `--radius`                                  | `components/ui/sonner.tsx`, `components/ui/sidebar.tsx`, Tailwind scale in `styles/globals.css` | **Kept**                     | Referenced.                                                                                                                                                                                                                                                                                                                                  |
| `--focus-ring-width`, `--focus-ring-offset` | `styles/globals.css` global `:focus-visible`                                                    | **Kept**                     | Referenced.                                                                                                                                                                                                                                                                                                                                  |
| `--shadow-card`                             | `components/Nav.tsx`; now also `.paper-panel`                                                   | **Kept/adopted**             | Referenced directly and by `.paper-panel`.                                                                                                                                                                                                                                                                                                   |
| `--shadow-elevated`                         | `components/HeroCarousel.tsx`; now also `.paper-panel`                                          | **Kept/adopted**             | Referenced directly and by `.paper-panel`.                                                                                                                                                                                                                                                                                                   |

The JSON catalogue's `layout.transition` field was removed with the two unused
transition tokens so the catalogue contains no orphaned entries.

### `.paper-panel` shadow

`styles/globals.css` previously hard-coded:

```css
box-shadow:
  0 1px 2px color-mix(in oklch, var(--foreground) 4%, transparent),
  0 12px 32px -24px color-mix(in oklch, var(--foreground) 28%, transparent);
```

It now consumes the theme-aware runtime tokens:

```css
box-shadow: var(--shadow-card), var(--shadow-elevated);
```

Light values (`0 1px 2px rgb(0 0 0 / 0.08)`, `0 12px 32px -24px rgb(0 0 0 / 0.3)`) and
dark values (`0 1px 2px rgb(0 0 0 / 0.4)`, `0 8px 24px rgb(0 0 0 / 0.45)`) reproduce
the intended soft two-layer neutral shadow without per-theme `color-mix`.

---

## 5. Token validation (`scripts/tokens/`)

**Files**

- `scripts/tokens/validator.ts` — parser, resolver, validator, contrast matrix, JSON↔CSS parity.
- `scripts/tokens/cli.ts` — `pnpm tokens:check` entrypoint (`--matrix` prints the full matrix; exit code 1 on failure).
- `scripts/tokens/validator.test.ts` — Node test-runner unit tests (`pnpm tokens:test`).

**Checks (all fail the command)**

1. **Duplicate keys** — duplicate custom properties in the same CSS scope
   (`DUPLICATE_CSS_KEY`) and duplicate JSON keys at any object depth
   (`DUPLICATE_JSON_KEY`), including JSON parse errors (`JSON_PARSE_ERROR`).
2. **Missing references** — every `var(--token)` in `tokens/Color.css`,
   `tokens/tokens.css`, and `styles/globals.css` must resolve to a defined token or
   an explicitly allowlisted runtime-provided variable (`--font-instrument`,
   `--font-fraunces`, `--font-plex-mono` from `next/font`; and
   `--radix-accordion-content-height` from Radix). Reported as
   `MISSING_TOKEN_REFERENCE`. Circular references are rejected
   (`CIRCULAR_TOKEN_REFERENCE`).
3. **Valid hex** — every `#…` literal in CSS and JSON colour fields must be 3, 4, 6,
   or 8 hex digits (`INVALID_HEX`).
4. **Light/dark parity** — every `:root` token in `tokens/tokens.css` must have a
   `.dark` override except explicitly structural root-only tokens
   (`--content-max-width`, `--reading-max-width`, `--radius`, `--focus-ring-width`,
   `--focus-ring-offset`), and `.dark` must not declare tokens absent from `:root`
   (`LIGHT_DARK_PARITY`).
5. **WCAG 2.2 contrast matrix** — resolves runtime variables for both themes and
   checks:
   - primary/muted/card/popover/action/sidebar/destructive text pairs at **4.5:1**
     (normal text, WCAG 1.4.3);
   - `--muted-foreground` on every surface (`--background`, `--card`, `--popover`,
     `--muted`, `--secondary`) at **4.5:1**;
   - control boundaries `--input` on every input-bearing surface (`--background`,
     `--card`, `--popover`, `--muted`, `--secondary`, `--sidebar`) at **3:1**
     (WCAG 1.4.11 non-text);
   - focus rings `--ring` on every surface and `--sidebar-ring` on `--sidebar` at
     **3:1**.
     Any failure emits `CONTRAST_FAILURE` and exits non-zero. Decorative `--border`
     is intentionally excluded (documented below 3:1 by design).

   Current result: **68/68 checks pass** (34 light + 34 dark), covering 47 root
   tokens, 42 dark tokens, 18 primitives, and 216 CSS references.

6. **JSON catalogue parity** — every `color`/`colorLight` field must map to a
   runtime token (`UNMAPPED_JSON_TOKEN`), and mapped colour, layout, radius, shadow,
   and focus fields must equal the resolved runtime CSS values in the declared theme
   (`JSON_CSS_MISMATCH`).

**CI wiring**

```json
"tokens:check": "pnpm exec tsx scripts/tokens/cli.ts",
"tokens:test": "pnpm exec tsx --test scripts/tokens/*.test.ts",
"verify:domain": "pnpm run tokens:check && pnpm run tokens:test && pnpm run lint:domain && …",
"ci": "pnpm run verify:domain && pnpm run circular:domain"
```

Existing `web:unit`, `web:lint`, `web:build`, `web:test`, and all `data:*` scripts
are unchanged. No new dependencies were added (`tsx` and the Node test runner were
already in use by `scripts/data/*`).

---

## 6. Historical docs handling

All files under `docs/design-tokens/` describe the retired
`@vetwo/design-tokens` package and its old `primitives`/`themes` JSON schema. Each
Markdown file now carries a historical/superseded banner pointing to
[`docs/ui/design-system.md`](design-system.md) and this decision record; the JSON
contrast report is indexed as historical in `docs/design-tokens/README.md`
(JSON cannot carry a comment banner and is left as a historical artifact).

---

## 7. Preserved constraints

- No colour values changed beyond the Phase 0 baseline; `colorLight.background`
  remains `#FFFFFF`; dark surfaces/inputs remain the Phase 0 values.
- No component API, scientific calculation, canonical data, public API, or solver
  behaviour changed.
- `docs/ui/design-modernization-roadmap.md` Phase A decisions are now resolved;
  Phase B has not been started by this decision.
