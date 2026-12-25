"use client";

import { useMemo } from "react";
import { useLenis } from "@/components/providers/SmoothScrolling";
import type Lenis from "lenis";

/**
 * Controller API consumed by transition orchestration code (e.g. the
 * unified PageTransition). Backed by the Lenis instance created by
 * `SmoothScrollProvider`; every method is a no-op while smooth scrolling
 * is inactive (no Lenis instance).
 */
export interface SmoothScrollController {
  /** Resume the Lenis smooth-scroll instance (no-op when inactive). */
  start: () => void;
  /** Suspend the Lenis smooth-scroll instance (wheel/touch held). */
  stop: () => void;
  /** The live Lenis instance, or null when smooth scrolling is inactive. */
  getLenis: () => Lenis | null;
}

/**
 * Exposes the provider's Lenis instance as a small controller:
 * `stop()`/`start()` suspend/resume smooth scrolling, and
 * `getLenis()` returns the raw instance (for `resize()` and friends).
 */
export function useSmoothScroll(): SmoothScrollController {
  const lenis = useLenis();
  return useMemo<SmoothScrollController>(
    () => ({
      start: () => {
        lenis?.start();
      },
      stop: () => {
        lenis?.stop();
      },
      getLenis: () => lenis,
    }),
    [lenis],
  );
}
