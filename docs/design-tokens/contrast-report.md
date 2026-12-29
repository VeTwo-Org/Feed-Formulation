# Design Token Contrast Report

> **HISTORICAL / SUPERSEDED (2026-12-29, Roadmap Phase A).** This report was produced
> by the retired `@vetwo/design-tokens` package and old JSON schema. It is not the
> current contrast evidence. See [`../ui/design-system.md`](../ui/design-system.md),
> [`../ui/token-governance-decision.md`](../ui/token-governance-decision.md), and run
> `pnpm tokens:check -- --matrix` for the current runtime WCAG 2.2 matrix.

Standard: WCAG 2.2. Generated deterministically by `@vetwo/design-tokens validate`.

Summary: 64 PASS, 0 FAIL, 8 ADVISORY.

| Theme | Foreground token                         | Background token                         | Measured ratio | Required threshold                           | Result     |
| ----- | ---------------------------------------- | ---------------------------------------- | -------------: | -------------------------------------------- | ---------- |
| light | `color.text.primary`                     | `color.surface.canvas`                   |         19.8:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.text.primary`                     | `color.surface.canvas`                   |         19.8:1 | 3:1 WCAG 2.2 AA large-text contrast          | PASS       |
| light | `color.text.secondary`                   | `color.surface.canvas`                   |         7.81:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.text.secondary`                   | `color.surface.canvas`                   |         7.81:1 | 3:1 WCAG 2.2 AA large-text contrast          | PASS       |
| light | `color.text.tertiary`                    | `color.surface.canvas`                   |         4.74:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS       |
| light | `color.text.tertiary`                    | `color.surface.canvas`                   |         4.74:1 | 3:1 WCAG 2.2 AA large-text contrast          | PASS       |
| light | `color.text.placeholder`                 | `color.surface.primary`                  |         4.74:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS       |
| light | `color.text.primary`                     | `color.surface.elevated`                 |        18.16:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.text.inverse`                     | `color.surface.inverse`                  |         19.8:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.border.default`                   | `color.surface.canvas`                   |         4.74:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.border.focus`                     | `color.surface.canvas`                   |         19.8:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.border.focus`                     | `color.surface.elevated`                 |        18.16:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.border.subtle`                    | `color.surface.canvas`                   |         1.48:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| light | `color.border.disabled`                  | `color.surface.canvas`                   |         1.48:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| light | `color.interactive.primary.foreground`   | `color.interactive.primary.background`   |         19.8:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.interactive.primary.border`       | `color.surface.canvas`                   |         19.8:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.interactive.secondary.foreground` | `color.interactive.secondary.background` |        16.44:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.interactive.secondary.border`     | `color.surface.canvas`                   |         4.74:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.interactive.tertiary.foreground`  | `color.interactive.tertiary.background`  |        17.93:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.interactive.tertiary.border`      | `color.surface.canvas`                   |         4.74:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.interactive.hover.foreground`     | `color.interactive.hover.background`     |        17.93:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.interactive.hover.border`         | `color.surface.canvas`                   |        17.93:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.interactive.pressed.foreground`   | `color.interactive.pressed.background`   |        15.13:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.interactive.pressed.border`       | `color.surface.canvas`                   |        15.13:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.interactive.selected.foreground`  | `color.interactive.selected.background`  |        14.23:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.interactive.selected.border`      | `color.surface.canvas`                   |         4.74:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.interactive.disabled.foreground`  | `color.interactive.disabled.background`  |         4.35:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| light | `color.interactive.disabled.border`      | `color.surface.canvas`                   |         1.48:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| light | `color.status.success.foreground`        | `color.status.success.background`        |        16.44:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.status.success.border`            | `color.status.success.background`        |         4.35:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.status.warning.foreground`        | `color.status.warning.background`        |        16.44:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.status.warning.border`            | `color.status.warning.background`        |         4.35:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.status.danger.foreground`         | `color.status.danger.background`         |        16.44:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.status.danger.border`             | `color.status.danger.background`         |         4.35:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| light | `color.status.info.foreground`           | `color.status.info.background`           |        16.44:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| light | `color.status.info.border`               | `color.status.info.background`           |         4.35:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.text.primary`                     | `color.surface.canvas`                   |        20.12:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.text.primary`                     | `color.surface.canvas`                   |        20.12:1 | 3:1 WCAG 2.2 AA large-text contrast          | PASS       |
| dark  | `color.text.secondary`                   | `color.surface.canvas`                   |         8.33:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.text.secondary`                   | `color.surface.canvas`                   |         8.33:1 | 3:1 WCAG 2.2 AA large-text contrast          | PASS       |
| dark  | `color.text.tertiary`                    | `color.surface.canvas`                   |         4.62:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS       |
| dark  | `color.text.tertiary`                    | `color.surface.canvas`                   |         4.62:1 | 3:1 WCAG 2.2 AA large-text contrast          | PASS       |
| dark  | `color.text.placeholder`                 | `color.surface.primary`                  |         7.75:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.text.primary`                     | `color.surface.elevated`                 |        17.65:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.text.inverse`                     | `color.surface.inverse`                  |        18.97:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.border.default`                   | `color.surface.canvas`                   |         8.33:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.border.focus`                     | `color.surface.canvas`                   |        20.12:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.border.focus`                     | `color.surface.elevated`                 |        17.65:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.border.subtle`                    | `color.surface.canvas`                   |         1.44:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| dark  | `color.border.disabled`                  | `color.surface.canvas`                   |         1.39:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| dark  | `color.interactive.primary.foreground`   | `color.interactive.primary.background`   |        18.97:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.interactive.primary.border`       | `color.surface.canvas`                   |        20.12:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.interactive.secondary.foreground` | `color.interactive.secondary.background` |         14.5:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.interactive.secondary.border`     | `color.surface.canvas`                   |         4.43:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.interactive.tertiary.foreground`  | `color.interactive.tertiary.background`  |        20.12:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.interactive.tertiary.border`      | `color.surface.canvas`                   |         4.43:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.interactive.hover.foreground`     | `color.interactive.hover.background`     |        15.72:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.interactive.hover.border`         | `color.surface.canvas`                   |        16.67:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.interactive.pressed.foreground`   | `color.interactive.pressed.background`   |        13.36:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.interactive.pressed.border`       | `color.surface.canvas`                   |        14.17:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.interactive.selected.foreground`  | `color.interactive.selected.background`  |         14.5:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.interactive.selected.border`      | `color.surface.canvas`                   |         4.43:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.interactive.disabled.foreground`  | `color.interactive.disabled.background`  |         3.78:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| dark  | `color.interactive.disabled.border`      | `color.surface.canvas`                   |         1.39:1 | Advisory only (decorative or inactive state) | ADVISORY   |
| dark  | `color.status.success.foreground`        | `color.status.success.background`        |        16.33:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.status.success.border`            | `color.status.success.background`        |         6.76:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.status.warning.foreground`        | `color.status.warning.background`        |        16.33:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.status.warning.border`            | `color.status.warning.background`        |         6.76:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.status.danger.foreground`         | `color.status.danger.background`         |        16.33:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.status.danger.border`             | `color.status.danger.background`         |         6.76:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |
| dark  | `color.status.info.foreground`           | `color.status.info.background`           |        16.33:1 | 4.5:1 WCAG 2.2 AA normal-text contrast       | PASS (AAA) |
| dark  | `color.status.info.border`               | `color.status.info.background`           |         6.76:1 | 3:1 WCAG 2.2 non-text contrast               | PASS       |

Decorative subtle dividers and inactive states are shown as advisory because applicable WCAG contrast exceptions or non-essential decoration may apply. Focus indicators and functional borders have required non-text contrast checks.
