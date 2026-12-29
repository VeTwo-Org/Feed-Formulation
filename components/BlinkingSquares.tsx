'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

/*
 * BlinkingSquares
 *
 * A local, dependency-free adaptation of the React Bits Pro "Blinking Squares"
 * background: a quiet grid of small squares that twinkle in soft clusters and
 * fade toward the edges. It reads the project's live `color` token so it
 * follows the monochrome light/dark theme automatically. Motion pauses when
 * offscreen, when the tab is hidden, and for prefers-reduced-motion.
 */

export type BlinkingSquaresProps = {
  className?: string;
  gridSize?: number;
  squareSize?: number;
  fadeStart?: number;
  fadeEnd?: number;
  falloff?: number;
  minBrightness?: number;
  twinkleSpeed?: number;
  twinkleStrength?: number;
  grouping?: number;
  seed?: number;
  intensity?: number;
  paused?: boolean;
  cursorInteraction?: boolean;
  squareColor?: string;
  glintColor?: string;
};

function random(seed: number) {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function resolveColor(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  const match = value.match(/^var\((--[^)]+)\)$/);
  if (!match) return value;
  const resolved = getComputedStyle(document.documentElement).getPropertyValue(match[1]).trim();
  return resolved || fallback;
}

export function BlinkingSquares({
  className,
  gridSize = 52,
  squareSize = 0.57,
  fadeStart = 0.33,
  fadeEnd = 1,
  falloff = 1.25,
  minBrightness = 0.55,
  twinkleSpeed = 1.4,
  twinkleStrength = 0.94,
  grouping = 0.58,
  seed = 0,
  intensity = 1.16,
  paused = false,
  cursorInteraction = true,
  squareColor,
  glintColor,
}: BlinkingSquaresProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reduceQuery.matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let colors = { square: '#0a0a0a', glint: '#0a0a0a' };
    let visible = true;
    let raf = 0;
    let running = false;
    let startedAt = performance.now();
    let pointer = { x: 0, y: 0, active: false };

    const syncColors = () => {
      const computed = getComputedStyle(wrapper).color || '#0a0a0a';
      colors = {
        square: resolveColor(squareColor, computed),
        glint: resolveColor(glintColor, squareColor ?? computed),
      };
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncColors();
      draw((performance.now() - startedAt) / 1000);
    };

    const draw = (time: number) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const cell = Math.max(12, gridSize);
      const square = Math.max(1, cell * Math.min(1, Math.max(0.1, squareSize)));
      const inset = (cell - square) / 2;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const halfW = width / 2;
      const halfH = height / 2;
      const maxRadius = Math.max(halfW, halfH);

      ctx.fillStyle = colors.square;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const cellSeed = seed + row * 977 + col * 131 + 17;
          const base = random(cellSeed);
          const groupSeed = seed + Math.floor(row / 3) * 577 + Math.floor(col / 3) * 251 + 31;
          const group = random(groupSeed);
          const glintSeed = random(cellSeed + 911);

          const cx = (col + 0.5) * cell;
          const cy = (row + 0.5) * cell;
          const dx = (cx - width / 2) / maxRadius;
          const dy = (cy - height / 2) / maxRadius;
          const distance = Math.sqrt(dx * dx + dy * dy);

          let envelope = 1;
          if (distance > fadeStart) {
            const t = Math.min(1, (distance - fadeStart) / Math.max(fadeEnd - fadeStart, 0.001));
            envelope = Math.pow(1 - t, Math.max(falloff, 0.1));
          }
          if (envelope <= 0.003) continue;

          const phase = (base * (1 - grouping) + group * grouping) * Math.PI * 2;
          const frequency = twinkleSpeed * (0.72 + base * 0.65);
          const rawWave = 0.5 + 0.5 * Math.sin(time * frequency + phase);
          const wave = Math.pow(rawWave, Math.max(0.6, 2.3 - twinkleStrength * 1.35));
          const brightness = minBrightness + (1 - minBrightness) * wave;

          let alpha = 0.085 * brightness * intensity * envelope;

          if (cursorInteraction && pointer.active) {
            const px = cx - pointer.x;
            const py = cy - pointer.y;
            const distanceToPointer = Math.sqrt(px * px + py * py);
            const radius = cell * 4.5;
            if (distanceToPointer < radius) {
              const boost = 1 - distanceToPointer / radius;
              alpha *= 1 + boost * 1.15;
            }
          }

          const isGlint = glintSeed > 1 - grouping * 0.28 && wave > 0.72;
          if (isGlint) {
            alpha *= 1.35;
            ctx.fillStyle = colors.glint;
          } else {
            ctx.fillStyle = colors.square;
          }

          ctx.globalAlpha = Math.min(0.85, alpha);
          ctx.fillRect(col * cell + inset, row * cell + inset, square, square);
        }
      }

      ctx.globalAlpha = 1;
    };

    const shouldAnimate = () => !paused && !reduced && visible && !document.hidden;

    const loop = (now: number) => {
      if (!shouldAnimate()) {
        running = false;
        draw((now - startedAt) / 1000);
        return;
      }
      draw((now - startedAt) / 1000);
      raf = window.requestAnimationFrame(loop);
    };

    const ensureLoop = () => {
      if (shouldAnimate()) {
        if (!running) {
          running = true;
          startedAt = performance.now();
          raf = window.requestAnimationFrame(loop);
        }
      } else if (running) {
        running = false;
        window.cancelAnimationFrame(raf);
        draw((performance.now() - startedAt) / 1000);
      } else {
        draw((performance.now() - startedAt) / 1000);
      }
    };

    const onThemeChange = () => {
      syncColors();
      if (!running) draw((performance.now() - startedAt) / 1000);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!cursorInteraction) return;
      const rect = wrapper.getBoundingClientRect();
      pointer = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active:
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom &&
          event.clientX >= rect.left &&
          event.clientX <= rect.right,
      };
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => ensureLoop();
    const onMotionPreference = () => {
      reduced = reduceQuery.matches;
      ensureLoop();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        ensureLoop();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(wrapper);

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme'],
    });

    document.addEventListener('visibilitychange', onVisibility);
    reduceQuery.addEventListener('change', onMotionPreference);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    resize();
    ensureLoop();

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduceQuery.removeEventListener('change', onMotionPreference);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [
    cursorInteraction,
    fadeEnd,
    fadeStart,
    falloff,
    glintColor,
    gridSize,
    grouping,
    intensity,
    minBrightness,
    paused,
    seed,
    squareColor,
    squareSize,
    twinkleSpeed,
    twinkleStrength,
  ]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-slot="blinking-squares"
      className={cn('pointer-events-none overflow-hidden', className)}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
