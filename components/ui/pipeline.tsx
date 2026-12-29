'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';

import { cn } from '@/lib/utils';

/*
 * Pipeline
 *
 * A workflow graph where step nodes run as animated data flows between them.
 * Matches the React Bits Pro "Pipeline" component's visual contract:
 *   • rectangular nodes with label + optional sub-label
 *   • SVG edges connecting node output → node input ports
 *   • a glowing particle travels each edge on a staggered loop
 *   • the whole graph is responsive (scales to container width)
 *   • honours prefers-reduced-motion (particles stop, edges remain)
 *
 * Usage:
 *   <Pipeline
 *     nodes={[
 *       { id: "a", label: "Request" },
 *       { id: "b", label: "Validate", sub: "checks" },
 *     ]}
 *     edges={[{ from: "a", to: "b" }]}
 *   />
 *
 * Layout is computed automatically for a single horizontal row.
 * Pass `layout` to override with explicit (x, y) positions (0–1 fractions
 * of the container width/height).
 */

export interface PipelineNode {
  id: string;
  label: string;
  sub?: string;
  /** Mark this node as the terminal / success state. */
  terminal?: boolean;
}

export interface PipelineEdge {
  from: string;
  to: string;
  /** Delay before the particle starts (seconds). Defaults to stagger index × 0.4s. */
  delay?: number;
}

export interface PipelineLayout {
  /** 0–1 fraction of container width */
  x: number;
  /** 0–1 fraction of container height */
  y: number;
}

export interface PipelineProps {
  nodes: PipelineNode[];
  edges: PipelineEdge[];
  /** Override automatic horizontal layout with explicit positions. */
  layout?: Record<string, PipelineLayout>;
  /** Particle travel duration in seconds. Default 1.6 */
  particleDuration?: number;
  /** Loop delay between particle cycles in seconds. Default 2.4 */
  loopDelay?: number;
  className?: string;
}

// ─── constants ───────────────────────────────────────────────────────────────

const NODE_W = 88;
const NODE_H = 40;
const CANVAS_H = 110;
const PARTICLE_R = 3.5;

// ─── helpers ─────────────────────────────────────────────────────────────────

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Point on a cubic bezier at t ∈ [0,1] */
function bezierPoint(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number
): [number, number] {
  const mt = 1 - t;
  const x =
    mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
  const y =
    mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
  return [x, y];
}

/** Build the cubic bezier path string from source centre-right to target centre-left */
function edgePath(
  sx: number,
  sy: number,
  tx: number,
  ty: number
): { d: string; p0: [number, number]; p3: [number, number] } {
  const cp = Math.abs(tx - sx) * 0.45;
  const p0: [number, number] = [sx, sy];
  const p1: [number, number] = [sx + cp, sy];
  const p2: [number, number] = [tx - cp, ty];
  const p3: [number, number] = [tx, ty];
  return {
    d: `M${p0[0]},${p0[1]} C${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`,
    p0,
    p3,
  };
}

// ─── Animated particle along a bezier edge ───────────────────────────────────

function EdgeParticle({
  p0,
  p1cp,
  p2cp,
  p3,
  duration,
  delay,
  loopDelay,
  reduced,
  gradientId,
}: {
  p0: [number, number];
  p1cp: [number, number];
  p2cp: [number, number];
  p3: [number, number];
  duration: number;
  delay: number;
  loopDelay: number;
  reduced: boolean;
  gradientId: string;
}) {
  const circleRef = useRef<SVGCircleElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (reduced) return;
    const circle = circleRef.current;
    if (!circle) return;

    const totalMs = (duration + loopDelay) * 1000;
    const travelMs = duration * 1000;
    const delayMs = delay * 1000;

    let start: number | null = null;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = (now - start - delayMs) % totalMs;

      if (elapsed < 0 || elapsed > travelMs) {
        // Hidden outside travel window
        circle.style.opacity = '0';
      } else {
        const t = elapsed / travelMs;
        const [cx, cy] = bezierPoint(p0, p1cp, p2cp, p3, t);
        circle.setAttribute('cx', String(cx));
        circle.setAttribute('cy', String(cy));
        circle.style.opacity = String(
          // fade in first 10%, fade out last 10%
          t < 0.1 ? t / 0.1 : t > 0.9 ? (1 - t) / 0.1 : 1
        );
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [p0, p1cp, p2cp, p3, duration, delay, loopDelay, reduced]);

  if (reduced) return null;

  return (
    <circle
      ref={circleRef}
      r={PARTICLE_R}
      cx={p0[0]}
      cy={p0[1]}
      fill={`url(#${gradientId})`}
      style={{ opacity: 0, willChange: 'cx,cy,opacity' }}
    />
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function Pipeline({
  nodes,
  edges,
  layout,
  particleDuration = 1.6,
  loopDelay = 2.4,
  className,
}: PipelineProps) {
  const uid = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(480);
  const [reduced, setReduced] = useState(false);

  // Responsive width
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      setWidth(entries[0]?.contentRect.width ?? 480);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reduced motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // ── Compute node positions ────────────────────────────────────────────────

  const scale = width / 480; // scale to container
  const nw = NODE_W * scale;
  const nh = NODE_H * scale;
  const canvasH = CANVAS_H * scale;
  const fontSize = Math.max(9, 11 * scale);
  const subSize = Math.max(7, 8.5 * scale);

  const positions: Record<string, { cx: number; cy: number }> = {};

  if (layout) {
    for (const [id, pos] of Object.entries(layout)) {
      positions[id] = { cx: pos.x * width, cy: pos.y * canvasH };
    }
  } else {
    // Auto: single horizontal row, evenly spaced
    const count = nodes.length;
    const totalNodeW = count * nw;
    const gaps = count - 1;
    const totalGapW = width - totalNodeW - 20 * scale; // 10px padding each side
    const gapW = gaps > 0 ? totalGapW / gaps : 0;
    const startX = 10 * scale + nw / 2;
    const cy = canvasH / 2;
    nodes.forEach((node, i) => {
      positions[node.id] = {
        cx: startX + i * (nw + gapW),
        cy,
      };
    });
  }

  // ── Build edges ───────────────────────────────────────────────────────────

  type ComputedEdge = {
    id: string;
    d: string;
    p0: [number, number];
    p1cp: [number, number];
    p2cp: [number, number];
    p3: [number, number];
    delay: number;
  };

  const computedEdges: ComputedEdge[] = edges
    .map((edge, i) => {
      const src = positions[edge.from];
      const tgt = positions[edge.to];
      if (!src || !tgt) return null as unknown as ComputedEdge;

      const sx = src.cx + nw / 2;
      const sy = src.cy;
      const tx = tgt.cx - nw / 2;
      const ty = tgt.cy;

      const cp = Math.abs(tx - sx) * 0.45;
      const p0: [number, number] = [sx, sy];
      const p1cp: [number, number] = [sx + cp, sy];
      const p2cp: [number, number] = [tx - cp, ty];
      const p3: [number, number] = [tx, ty];

      const { d } = edgePath(sx, sy, tx, ty);
      return {
        id: `${edge.from}-${edge.to}`,
        d,
        p0,
        p1cp,
        p2cp,
        p3,
        delay: edge.delay ?? i * 0.4,
      };
    })
    .filter(Boolean);

  const gradientId = `pl-grad-${uid}`;

  return (
    <div ref={wrapRef} className={cn('w-full select-none', className)} aria-hidden="true">
      <svg
        width={width}
        height={canvasH}
        viewBox={`0 0 ${width} ${canvasH}`}
        className="block overflow-visible"
      >
        <defs>
          {/* Particle glow gradient */}
          <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ── Edges ─────────────────────────────────────────────────── */}
        {computedEdges.map((edge) => (
          <g key={edge.id}>
            {/* Track line */}
            <path d={edge.d} fill="none" stroke="var(--border)" strokeWidth={1.5} />
            {/* Animated particle */}
            <EdgeParticle
              p0={edge.p0}
              p1cp={edge.p1cp}
              p2cp={edge.p2cp}
              p3={edge.p3}
              duration={particleDuration}
              delay={edge.delay}
              loopDelay={loopDelay}
              reduced={reduced}
              gradientId={gradientId}
            />
          </g>
        ))}

        {/* ── Nodes ─────────────────────────────────────────────────── */}
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          const nx = pos.cx - nw / 2;
          const ny = pos.cy - nh / 2;

          return (
            <g key={node.id}>
              {/* Node background */}
              <rect
                x={nx}
                y={ny}
                width={nw}
                height={nh}
                rx={3 * scale}
                fill="var(--card)"
                stroke={node.terminal ? 'var(--foreground)' : 'var(--border)'}
                strokeWidth={node.terminal ? 1.5 : 1}
              />
              {/* Input port dot */}
              <circle cx={nx} cy={pos.cy} r={3 * scale} fill="var(--border)" />
              {/* Output port dot */}
              <circle cx={nx + nw} cy={pos.cy} r={3 * scale} fill="var(--border)" />

              {/* Label */}
              <text
                x={pos.cx}
                y={pos.cy + (node.sub ? -4 * scale : 1)}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--foreground)"
                fontFamily="var(--font-sans)"
                fontWeight={600}
                fontSize={fontSize}
              >
                {node.label}
              </text>

              {/* Sub-label */}
              {node.sub && (
                <text
                  x={pos.cx}
                  y={pos.cy + 8 * scale}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="var(--muted-foreground)"
                  fontFamily="var(--font-mono)"
                  fontSize={subSize}
                  letterSpacing="0.07em"
                  style={{ textTransform: 'uppercase' } as CSSProperties}
                >
                  {node.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
