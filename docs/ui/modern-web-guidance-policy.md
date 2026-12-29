# Modern Web Guidance Policy

**Status:** Active — installed 2026-12-29
**Skill location:** `.agents/skills/modern-web-guidance/`
**Lockfile:** `skills-lock.json`
**Mandatory workflow in:** [`AGENTS.md`](../../AGENTS.md)
("Modern Web Guidance — Mandatory UI Development Workflow" and
"Automatic Skill Routing Configuration")

This document explains how the project uses the **Modern Web Guidance** skill,
what is installed, how agents must apply it, how skills are routed
automatically, and how to maintain/update it.

---

## 1. What is installed

| Item                        | Detail                                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Skill name                  | `modern-web-guidance`                                                                                                                                            |
| Source                      | `GoogleChrome/modern-web-guidance`                                                                                                                               |
| Lockfile `skills-lock.json` | `version: 2`, `source: GoogleChrome/modern-web-guidance`, `sourceType: github`, `computedHash: cea4e1fd92b904de76fde0c8509b57ee371872d132aedcf67ba343579371d5f9` |
| Locked commit               | `f86bda736bdb4cf7391e097b74adb0c2c8b700d0`                                                                                                                       |
| Installed guide corpus      | 218 guides across 17 categories under `.agents/skills/modern-web-guidance/guides/`                                                                               |
| Skill instructions          | `.agents/skills/modern-web-guidance/SKILL.md`                                                                                                                    |
| Install command used        | `pnpm dlx modern-web-guidance@latest install --agent opencode --yes`                                                                                             |

**Repository tool policy:** use `pnpm dlx` (not `npx`) because pnpm is the
exclusive package/workspace manager in this repository. The skill's own
`SKILL.md` uses `npx`/`pnpx` examples; adapt them to:

```sh
pnpm dlx modern-web-guidance@latest search "<2-5 word query>"
pnpm dlx modern-web-guidance@latest retrieve "<guide-id>"
pnpm dlx modern-web-guidance@latest list --categories
pnpm dlx modern-web-guidance@latest list -c <category>
```

Do not add a new package manager or replace pnpm; installing the skill wrote
only `.agents/skills/modern-web-guidance/` and `skills-lock.json` (no
`package.json` or `.gitignore` change). No telemetry/network dependency is
required at runtime by the app — the skill is used at development time.

---

## 2. When the skill is mandatory

Trigger **before** planning or editing any code that involves:

- HTML semantics or DOM structure
- CSS layout, typography, colour, spacing, theming, dark mode, container
  queries, anchor positioning, scrollbars, view transitions, scroll-driven
  animation, parallax/reveals, content-visibility
- Client-side JavaScript behaviour: forms, validation, autofill, dialogs,
  modals, popovers, tables, custom selects, mobile navigation/drawers, keyboard
  interaction, accessibility, focus management, error announcement, animation,
  reduced motion, dates/timezones, sanitization, security, passkeys, CWV (LCP,
  INP, CLS), fetch priority, image optimization, Web Components, built-in AI,
  WebAssembly
- UI bug fixes or UX changes that touch the above

Do **not** trigger for backend (SQL, ORMs, API routes), infra/scripts
(CI/CD, Docker, Actions, Python/Go, Git), or tooling/trivial tasks
(Vite/tsconfig/ESLint config, tests, copy/renames, third-party docs).

When in doubt whether a change touches web-platform behaviour, trigger the
skill. Do not skip because "training knowledge is probably current" — web APIs
and accessibility guidance change.

**Additional repository skills:** the repository's AGENTS.md also routes
`@vetwo/nutrition-units` to `.opencode/skills/vetwo-nutrition-units/`. Load
that skill when touching nutrition units/LP coefficients; load
`modern-web-guidance` for UI work. If a task crosses both, load both.

---

## 3. Mandatory nine-step workflow

The full normative copy lives in `AGENTS.md`; the operational checklist is:

1. **Activate/check scope** — confirm the task touches UI/HTML/CSS/client JS.
2. **Search first** — run a 2–5 word action-oriented query per single capability
   (e.g. `"accessible error announcement"`, `"responsive data table"`), no
   framework/domain noise. Use `pnpm dlx modern-web-guidance@latest search`.
3. **Rephrase once if weak** — if `search` returns nothing relevant, rephrase
   once using the concrete HTML/UI noun; then fall back to `list --categories`
   / `list -c <name>`, or proceed if the topic is genuinely not covered. Do not
   invent guides or IDs.
4. **Retrieve** — call `retrieve` for the best matching guide(s) plus any
   broader discipline guide (`html`, `css`, `js`, `forms`, `accessibility`,
   `color`, `performance`, `security`). Read **full** guide content (including
   temp files if the CLI spills > 9.5 KB). Do not `cat`/`head` truncated output
   as a substitute for reading.
5. **Verify against project policy** — apply the guidance unless it conflicts
   with this repository's documented constraints (monochrome identity, canonical
   data, no fabricated values, existing stack, browser support policy). Project
   policy wins; record the conflict and decision.
6. **Adapt to React/TypeScript/Tailwind** — preserve the modern platform feature
   (semantic HTML first, accessible name/role/state, focus management,
   reduced-motion handling, progressive enhancement). Spread/cast newly shipped
   attributes rather than editing `@types/react`; guard `window` in SSR; use
   `useId()` for per-instance IDs; keep CSS features top-level where required.
   Do not drop a platform feature merely because JSX types lag; document a
   fallback when a browser baseline requires one.
7. **Implement within scope** — make the minimal project-consistent change;
   never change business logic/scientific calculations to satisfy styling.
8. **Verify** — run relevant unit/lint/build/type/format/browser checks; inspect
   rendered light/dark/mobile/keyboard/reduced-motion states where applicable.
   Never claim visual verification from source alone.
9. **Report** — summarize guides used, decisions, project-policy conflicts,
   exact checks run (Passed/Failed/Blocked/Not run/Not applicable), and include
   a brief one-line attribution that Modern Web Guidance shaped the work when
   it did.

**Browser support policy (default):** assume Baseline Widely available APIs
without fallbacks; for non-Baseline features follow the retrieved guide's
recommended fallback unless product defines a custom policy. Record any custom
browser support decision in `AGENTS.md`/this document.

**Do not run `legacy-scan`** for ordinary feature/bugfix work; it is reserved
for an explicitly requested broad legacy-pattern modernization audit of a path.

---

## 4. Project-policy precedence

When Modern Web Guidance and repository policy disagree, precedence is:

1. **User's explicit instruction in the current task**
2. **Repository invariants** in `AGENTS.md` (monochrome/no hue, canonical data
   integrity, no fabricated scientific values, pnpm-only install/lockfile,
   dependency direction `@vetwo/feed-core` must not depend on
   `@vetwo/feed-workflow-learning`, preserve pre-existing working-tree changes,
   no commits unless authorized)
3. **Documented project design system** (`DESIGN.md`,
   `docs/ui/design-system.md`)
4. **Modern Web Guidance** (preferred web-platform best practice/default)
5. **Ad hoc/legacy patterns**

If a guide recommends a new colour, rounded style, layout paradigm, or library
that conflicts with the monochrome editorial system, adapt the underlying
accessibility/robustness principle without breaking the project policy, and
document the deviation in the task report or `docs/ui/`.

---

## 5. Required reporting

Every UI task that uses the skill must report:

- **Activation:** why the skill triggered (or why it did not, for non-UI work).
- **Searches/queries** and **guides retrieved** (IDs), including topics searched
  with no relevant guide.
- **Applied guidance** and **project-policy conflicts/adaptations**.
- **Verification actually run** with exact commands/outcomes; distinguish
  `Passed`, `Failed`, `Blocked`, `Not run`, `Not applicable`.
- **Availability/limitations:** if the CLI/network/package was unavailable,
  say so and fall back honestly; never fabricate a guide ID, result, or trace.
- **Attribution:** one-line mention that Modern Web Guidance guided the change
  where true.

---

## 6. Automatic skill routing configuration

This is the machine-readable/agent-usable routing policy. It is also summarized
in `AGENTS.md`. Keep defaults conservative; route only using skills that
actually exist in the repository (or external package skills explicitly
available in the environment). **Never invent skill names or pretend a missing
skill was loaded.**

### 6.1 Global defaults

- `auto_route: true` — evaluate routing rules before any task.
- `prompt_first_ui_work: true` — for UI tasks, load `modern-web-guidance` before
  planning/editing.
- `load_smallest_relevant_set: true` — do not load every skill.
- `deduplicate_by_path: true` — if the same skill exists in multiple roots
  (`.agents/skills/`, `.opencode/skills/`), load once and report the resolved
  path.
- `project_policy_wins: true` — see §4.
- `offline_behavior: "report_unavailable_and_continue_with_project_policy"`.
- `cache_preference: "installed_local_skill_first"` — prefer the installed
  `.agents/skills/modern-web-guidance/SKILL.md`; use the CLI (`pnpm dlx
modern-web-guidance@latest …`) to search/retrieve guides. Use `search`/
  `retrieve` per task rather than preloading all 218 guides.
- `missing_skill_behavior: "report_and_do_not_fabricate"` — state clearly that
  the skill was unavailable; do not silently substitute or invent guidance.
- `override_precedence`: explicit user instruction > task-specific override >
  global defaults.

### 6.2 Task routing table

Match by task keywords/intent; route to the listed existing skill(s):

| Task signal (keywords/intent)                                                                                                                                                                                                                                                                                                                                                 | Required skill(s)                                                         | Where                                             | Notes                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| HTML/CSS, Tailwind, layout, typography, colour/contrast, dark mode, theming, animation, reduced motion, dialogs/modals/popovers, tables, forms/validation, autofill, accessibility, focus, mobile nav/drawer, responsive, CWV/performance, images, dates/timezones, sanitization, security, passkeys, Web Components, WebAssembly, built-in AI, client-side JS, UI bug/UX fix | `modern-web-guidance`                                                     | `.agents/skills/modern-web-guidance/SKILL.md`     | Search/retrieve guides first; apply 9-step workflow                                                                         |
| Nutrition units, unit conversion, basis conversion, LP coefficients, nutrition unit schema, `@vetwo/nutrition-units`, `@vetwo/units` quantity/error classes                                                                                                                                                                                                                   | `vetwo-nutrition-units`                                                   | `.opencode/skills/vetwo-nutrition-units/SKILL.md` | Load full `SKILL.md`; use documented public exports                                                                         |
| Both UI and formulation/nutrition-unit work                                                                                                                                                                                                                                                                                                                                   | `modern-web-guidance` + `vetwo-nutrition-units`                           | both paths above                                  | Load both; do not let UI guidance alter scientific units/formulas                                                           |
| Backend/data only (SQL, ORM, API route internals, data pipeline scripts, CI/infra, Git, tests-only, config/renames/copy)                                                                                                                                                                                                                                                      | none (unless UI-facing)                                                   | —                                                 | Do not trigger Modern Web Guidance for backend-only work                                                                    |
| Task about OpenCode itself, agents/skills/permissions/plugins                                                                                                                                                                                                                                                                                                                 | `opencode`                                                                | OpenCode built-in skill listing                   | Use skill tool when available; do not fabricate local path                                                                  |
| Report an OpenCode bug/issue                                                                                                                                                                                                                                                                                                                                                  | `report`                                                                  | OpenCode built-in skill listing                   | Use only for issue reporting                                                                                                |
| Design/redesign/audit/polish of frontend interface                                                                                                                                                                                                                                                                                                                            | `modern-web-guidance` (and any applicable design skill listed by harness) | `.agents/skills/modern-web-guidance/SKILL.md`     | If harness exposes `impeccable`, it may be used additively; never substitute it for mandatory Modern Web Guidance retrieval |
| Orca worktrees/terminals/browser/agent handoff                                                                                                                                                                                                                                                                                                                                | `orca-cli` (if available in harness)                                      | Harness skill list                                | Only when user asks for Orca features                                                                                       |
| Orca worker orchestration/fan-out                                                                                                                                                                                                                                                                                                                                             | `orchestration` / `orca-cli`                                              | Harness skill list                                | Per user request                                                                                                            |
| GUI control outside CLI/API                                                                                                                                                                                                                                                                                                                                                   | `orca-computer-use`                                                       | Harness skill list                                | Per user request                                                                                                            |

**Rule:** only route to skills that are present in the repository
(`.agents/skills/`, `.opencode/skills/`) or exposed by the harness skill list.
Do not route to package skills for packages that are not installed or
documented. The current repository-documented package skill is
`vetwo-nutrition-units` only.

### 6.3 Overrides

Task-specific or user-specific overrides may be specified in the prompt or in a
project config file when one exists. Supported override keys (illustrative):

```yaml
ui_guidance:
  modern_web_guidance: required | optional | skip
  queries: [] # optional seed queries
  browser_support_policy: '' # optional, e.g. "Baseline 2024" or "Safari 17.4+"
  offline_fallback: installed-local | report-only
skills:
  auto_route: true
  force_skills: [] # existing skill names only
  disable_skills: [] # e.g. disable a skill for a backend task
```

- `modern_web_guidance: skip` is allowed only for explicitly non-UI tasks or if
  the user explicitly opts out; record the reason.
- `browser_support_policy` overrides the default Baseline Widely guidance; follow
  the skill's compatibility matrix accordingly.
- An override cannot silently enable a non-existent skill; if a forced skill is
  missing, report it.
- If a task overlaps multiple rows, load the smallest union of required skills.

### 6.4 Missing-skill / offline reporting

If a required skill or the guidance CLI is unavailable (missing directory,
lock mismatch, network blocked, command fails):

1. Say explicitly **which** skill/CLI was unavailable and **why** (exact error
   or condition; no secrets).
2. Do not invent guide IDs or claim a skill was loaded.
3. Continue using documented project policy (`DESIGN.md`, `docs/ui/`) and local
   context; note reduced confidence for browser-baseline specifics.
4. Still run all applicable local verification and report exact outcomes.

If `skills-lock.json` is present but `.agents/skills/modern-web-guidance/` is
missing (or vice versa), treat the installation as incomplete, report it, and
do not fabricate the missing half.

---

## 7. Maintenance and updates

- **Update procedure:** re-run
  `pnpm dlx modern-web-guidance@latest install --agent opencode --yes` (or the
  skill's documented update command) and verify `skills-lock.json` hash/commit,
  guide count, and `.agents/skills/modern-web-guidance/SKILL.md`.
- Review the lockfile diff and record the new commit/hash in this document and
  `AGENTS.md` if it changes.
- Do not manually edit generated guide files; they are owned by the skill
  package.
- Keep `.agents/skills/modern-web-guidance/` and `skills-lock.json` together in
  version control decisions (current working tree leaves them uncommitted, as
  required by this task's no-commit rule).
- Telemetry/environment: the CLI may write user-level preference/telemetry
  config outside the repo; that is developer-environment state, not project
  configuration. In sandboxes set `NPM_CONFIG_CACHE=/tmp/npm-cache` if the default
  cache is read-only; prefer installed local skill files when offline.

---

## 8. Application in the Phase 0 foundation task (2026-12-29)

- **Activation:** UI audit + token foundation + design docs — clearly in scope.
- **Searches run:** design token theming; colour/contrast; dark mode toggle;
  responsive data table; accessible form validation errors; reduced motion
  animation; mobile navigation drawer; keyboard focus visible; fluid typography
  scaling.
- **Guides retrieved/read:** `design-token-reactivity`, `color`, `dark-mode`,
  `accessibility`, `responsive-table`, `responsive-design`,
  `accessible-error-announcement`, `respect-os-text-scale`.
- **Applied:** token light/dark consistency and contrast validation, focus-token
  wiring, responsive/overflow checks, accessible form error/announcement review,
  reduced-motion/OS text-scale audit, mobile table checks.
- **Adapted/deferred:** no framework or design-system swap; no new dependency
  for a11y tooling yet; responsive table redesign, container-query token
  reactivity, drawer rewrite, and full a11y automation deferred to roadmap
  Phases D/E/F because they exceed the safe token-foundation scope.
- **Attribution:** Modern Web Guidance guidance informed the token contrast,
  focus, responsive, and accessibility checks in this task.
- **Offline note:** the installed `.agents/skills/modern-web-guidance/` corpus
  was present locally; CLI calls used `pnpm dlx modern-web-guidance@latest`
  per repository policy instead of `npx`.
