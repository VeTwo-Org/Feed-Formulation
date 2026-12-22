'use client';

import type { ReactNode } from 'react';

/**
 * Anchor scrolling is handled natively by styles/globals.css with reduced-motion
 * support. The provider is kept as a stable layout boundary without loading
 * Lenis/GSAP just to scroll to in-page anchors.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
