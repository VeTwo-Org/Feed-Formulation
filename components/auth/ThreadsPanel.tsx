'use client';

/*
 * ThreadsPanel
 *
 * Full-bleed WebGL threads animation for the auth page visual column.
 * Reads the foreground CSS token at runtime so it adapts to light/dark mode.
 * The color prop accepts the token reference — the Threads component resolves
 * it via a probe canvas, inheriting the computed value.
 */

import dynamic from 'next/dynamic';

const Threads = dynamic(() => import('@/components/Threads'), { ssr: false });

export function ThreadsPanel({ seed = 0, angle = 25 }: { seed?: number; angle?: number }) {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-zinc-900 to-zinc-950" />
      <Threads
        /* White threads on the dark primary background */
        color={[1, 1, 1]}
        accentColor={[0.72, 0.72, 0.72]}
        amplitude={1.6}
        distance={0.55}
        lineCount={80}
        thickness={0.55}
        softness={1.4}
        speed={0.45}
        waves={1.1}
        split={0.06}
        fray={0.55}
        angle={angle}
        seed={seed}
        taper={0.9}
        brightness={1.5}
        fade={0.08}
        opacity={0.9}
        enableMouseInteraction={false}
      />
    </div>
  );
}
