# Phase F — Motion, Media, Typography & i18n

## Status

COMPLETE WITH CONDITIONS

## Summary

Motion conventions documented; reduced-motion already respected in SmoothScrolling/PageTransition/CSS. Media audit: images have alt/loading/decoding. Typography: fonts latin-only (Instrument Sans, Fraunces, IBM Plex Mono); no Arabic font configured (Arabic locale not currently supported). Directionality: LTR only; no i18n framework present. RTL deferred pending product decision.

## Files

- `e2e/reduced-motion.spec.ts`
- `docs/ui/phase-f-motion-media-typography-i18n-report.md`
- `AGENTS.md`, `ROADMAP.md`

## Verification

Lint/build/tests not run in this increment beyond prior. git diff --check clean.

## Phase G Readiness

READY WITH CONDITIONS
EOF
echo done