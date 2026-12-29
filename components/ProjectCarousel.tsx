'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { EnginePlate } from '@/components/EnginePlate';
import { Pipeline, type PipelineNode, type PipelineEdge } from '@/components/ui/pipeline';
import { speciesList } from '@/lib/species';

/*
 * ProjectCarousel
 *
 * "Inside the project" section — four slides presented in two ways:
 *
 *  Desktop (≥ lg): arc-list sidebar on the left; active slide on the right.
 *    Each title is indented progressively further to suggest a curved arc.
 *    A progress bar on the active row fills over 10 s to signal autoplay.
 *
 *  Mobile (< lg): full-width snap-scroll strip with dot + counter controls.
 *
 * Slides 1–3 each embed a <Pipeline> workflow graph (animated particle
 * flowing along bezier edges between step nodes) instead of static SVG.
 */

const AUTOPLAY_MS = 10_000;

// ─── Pipeline data for each slide ────────────────────────────────────────────

const DATA_NODES: PipelineNode[] = [
  { id: 'horse', label: 'Horse' },
  { id: 'dairy', label: 'Dairy' },
  { id: 'beef', label: 'Beef' },
  { id: 'sheep', label: 'Sheep' },
  { id: 'goat', label: 'Goat' },
  { id: 'layer', label: 'Layer' },
  { id: 'broiler', label: 'Broiler' },
  { id: 'rabbit', label: 'Rabbit' },
  { id: 'store', label: 'Canonical store', sub: 'feeds · requirements', terminal: true },
];

// Fan-in layout: 8 source nodes → 1 store. x/y as fractions of 480×140.
const DATA_LAYOUT: Record<string, { x: number; y: number }> = {
  horse: { x: 0.09, y: 0.18 },
  dairy: { x: 0.31, y: 0.18 },
  beef: { x: 0.53, y: 0.18 },
  sheep: { x: 0.75, y: 0.18 },
  goat: { x: 0.09, y: 0.6 },
  layer: { x: 0.31, y: 0.6 },
  broiler: { x: 0.53, y: 0.6 },
  rabbit: { x: 0.75, y: 0.6 },
  store: { x: 0.5, y: 1.0 },
};

const DATA_EDGES: PipelineEdge[] = speciesList.map((s, i) => ({
  from: s.shortName.toLowerCase().replace('—', '').replace('poultry ', '').trim(),
  to: 'store',
  delay: i * 0.22,
}));

// Correct the edge from-IDs to match DATA_NODES ids
const DATA_EDGES_CORRECTED: PipelineEdge[] = [
  { from: 'horse', to: 'store', delay: 0.0 },
  { from: 'dairy', to: 'store', delay: 0.22 },
  { from: 'beef', to: 'store', delay: 0.44 },
  { from: 'sheep', to: 'store', delay: 0.66 },
  { from: 'goat', to: 'store', delay: 0.88 },
  { from: 'layer', to: 'store', delay: 1.1 },
  { from: 'broiler', to: 'store', delay: 1.32 },
  { from: 'rabbit', to: 'store', delay: 1.54 },
];

// Slide 2 — Formulation pipeline: Request → Validate → Normalize → Solve
const FORM_NODES: PipelineNode[] = [
  { id: 'request', label: 'Request', sub: 'frozen' },
  { id: 'validate', label: 'Validate', sub: 'checks' },
  { id: 'normalize', label: 'Normalize', sub: 'as-fed' },
  { id: 'solve', label: 'Solve', sub: 'HiGHS', terminal: true },
];
const FORM_EDGES: PipelineEdge[] = [
  { from: 'request', to: 'validate', delay: 0.0 },
  { from: 'validate', to: 'normalize', delay: 0.5 },
  { from: 'normalize', to: 'solve', delay: 1.0 },
];

// Slide 3 — Workflow trace: Step → Formula → Provenance (vertical chain)
const TRACE_NODES: PipelineNode[] = [
  { id: 'step', label: 'Step', sub: 'execution' },
  { id: 'formula', label: 'Formula', sub: 'substituted' },
  { id: 'provenance', label: 'Provenance', sub: 'source', terminal: true },
];
// Use vertical layout (y varies, x centre)
const TRACE_LAYOUT: Record<string, { x: number; y: number }> = {
  step: { x: 0.22, y: 0.2 },
  formula: { x: 0.5, y: 0.5 },
  provenance: { x: 0.78, y: 0.8 },
};
const TRACE_EDGES: PipelineEdge[] = [
  { from: 'step', to: 'formula', delay: 0.0 },
  { from: 'formula', to: 'provenance', delay: 0.7 },
];

// ─── Slide definitions ────────────────────────────────────────────────────────

type EnginePlateSlide = {
  id: string;
  label: string;
  isEnginePlate: true;
  image: string;
  imageAlt: string;
};

type PipelineSlide = {
  id: string;
  label: string;
  isEnginePlate?: false;
  meta: string;
  nodes: PipelineNode[];
  edges: PipelineEdge[];
  layout?: Record<string, { x: number; y: number }>;
  pipelineH?: number;
  title: string;
  body: string;
  action: { href: string; label: string } | null;
  image: string;
  imageAlt: string;
};

type Slide = EnginePlateSlide | PipelineSlide;

const SLIDES: Slide[] = [
  {
    id: 'engine',
    label: 'Engine plate',
    isEnginePlate: true,
    image: '/images/species/horse.jpg',
    imageAlt: 'Horse — engine plate example',
  },
  {
    id: 'data',
    label: 'Species data foundation',
    meta: '8 species',
    nodes: DATA_NODES,
    edges: DATA_EDGES_CORRECTED,
    layout: DATA_LAYOUT,
    pipelineH: 140,
    title: 'Species data foundation',
    body: 'Canonical feed catalogs, nutrient requirements, and constraints for each species stay separate and traceable.',
    action: null,
    image: '/images/species/dairy.jpg',
    imageAlt: 'Dairy cattle',
  },
  {
    id: 'pipeline',
    label: 'Validated formulation path',
    meta: 'Request → result',
    nodes: FORM_NODES,
    edges: FORM_EDGES,
    title: 'Validated formulation path',
    body: 'Requests are checked, normalized to as-fed units, solved, and reconstructed without zero-filling missing values.',
    action: null,
    image: '/images/species/sheep.jpg',
    imageAlt: 'Sheep',
  },
  {
    id: 'trace',
    label: 'Steps, formulas, provenance',
    meta: 'Learning hub',
    nodes: TRACE_NODES,
    edges: TRACE_EDGES,
    layout: TRACE_LAYOUT,
    title: 'Steps, formulas, provenance',
    body: 'Every workflow explains what ran, the substituted values, and where each number came from.',
    action: { href: '/learn', label: 'Open learning hub' },
    image: '/images/species/rabbit.jpg',
    imageAlt: 'Rabbit',
  },
];

// ─── Arc-list sidebar (desktop) ───────────────────────────────────────────────

function ArcList({
  active,
  onSelect,
  paused,
}: {
  active: number;
  onSelect: (i: number) => void;
  paused: boolean;
}) {
  const progressRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (paused) {
      cancelAnimationFrame(rafRef.current);
      if (progressRef.current) progressRef.current.style.transform = 'scaleX(0)';
      return;
    }

    startRef.current = performance.now();

    const tick = (now: number) => {
      const frac = Math.min((now - startRef.current) / AUTOPLAY_MS, 1);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${frac})`;
      if (frac < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, paused]);

  return (
    <nav aria-label="Project explainer slides" className="flex flex-col gap-0.5">
      {SLIDES.map((slide, i) => {
        const isActive = i === active;
        const arcOffset = i * 7; // each row indented more → arc effect

        return (
          <button
            key={slide.id}
            type="button"
            onClick={() => onSelect(i)}
            aria-current={isActive ? 'true' : undefined}
            style={{ paddingLeft: `${8 + arcOffset}px` }}
            className={[
              'group relative flex w-full items-center gap-3 rounded-sm py-3 pr-4 text-left',
              'transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              isActive
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            ].join(' ')}
          >
            <span className="editorial-label w-5 shrink-0 tabular-nums text-muted-foreground/50">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="flex-1 text-sm font-medium leading-snug">{slide.label}</span>
            {isActive && (
              <ArrowRight className="size-3.5 shrink-0 text-foreground/40" aria-hidden />
            )}
            {isActive && (
              <span
                ref={progressRef}
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-foreground/25"
                style={{ transform: 'scaleX(0)' }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}

// ─── Slide content panel ──────────────────────────────────────────────────────

function SlidePanel({ slide }: { slide: Slide }) {
  if (slide.isEnginePlate) {
    return <EnginePlate />;
  }

  return (
    <article className="xp-card paper-panel p-5">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3">
        <span className="editorial-label text-muted-foreground">{slide.label}</span>
        {slide.action ? (
          <Link
            href={slide.action.href}
            className="link-underline inline-flex items-center gap-1 text-xs font-medium text-foreground"
          >
            {slide.action.label}
            <ArrowRight className="size-3" aria-hidden />
          </Link>
        ) : (
          <span className="editorial-label text-muted-foreground">{slide.meta}</span>
        )}
      </div>

      {/* Pipeline graph + thumbnail */}
      <div className="mt-4 grid grid-cols-[1fr_120px] items-center gap-4">
        <Pipeline
          nodes={slide.nodes}
          edges={slide.edges}
          layout={slide.layout}
          particleDuration={1.8}
          loopDelay={2.6}
          className={slide.pipelineH ? `h-[${slide.pipelineH}px]` : undefined}
        />
        <div
          className="relative overflow-hidden border border-border bg-muted"
          style={{ aspectRatio: '3/4' }}
        >
          <Image
            src={slide.image}
            alt={slide.imageAlt}
            fill
            sizes="120px"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <div className="pointer-events-none absolute top-1.5 left-1.5 size-2.5 border-t border-l border-white/60" />
          <div className="pointer-events-none absolute top-1.5 right-1.5 size-2.5 border-t border-r border-white/60" />
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 size-2.5 border-b border-l border-white/60" />
          <div className="pointer-events-none absolute right-1.5 bottom-1.5 size-2.5 border-r border-b border-white/60" />
        </div>
      </div>

      <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em]">{slide.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{slide.body}</p>
    </article>
  );
}

// ─── Mobile slide ─────────────────────────────────────────────────────────────

function MobileSlide({ slide }: { slide: Slide }) {
  if (slide.isEnginePlate) {
    return <EnginePlate />;
  }

  return (
    <article className="xp-card paper-panel p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="editorial-label text-muted-foreground">{slide.label}</span>
        {slide.action ? (
          <Link
            href={slide.action.href}
            className="link-underline inline-flex items-center gap-1 text-xs font-medium text-foreground"
          >
            {slide.action.label}
            <ArrowRight className="size-3" aria-hidden />
          </Link>
        ) : (
          <span className="editorial-label text-muted-foreground">{slide.meta}</span>
        )}
      </div>
      <div className="mt-3">
        <Pipeline
          nodes={slide.nodes}
          edges={slide.edges}
          layout={slide.layout}
          particleDuration={1.8}
          loopDelay={2.6}
        />
      </div>
      <h3 className="mt-3 font-display text-lg font-semibold tracking-[-0.015em]">{slide.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{slide.body}</p>
    </article>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ProjectCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const total = SLIDES.length;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const scrollTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const clamped = ((index % total) + total) % total;
      if (track) track.scrollTo({ left: clamped * track.clientWidth, behavior: 'smooth' });
      setActive(clamped);
    },
    [total]
  );

  // 10 s autoplay
  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => {
      setActive((cur) => {
        const next = (cur + 1) % total;
        const track = trackRef.current;
        if (track) track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
        return next;
      });
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, total]);

  // Sync indicator from scroll
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      setActive(Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / track.clientWidth))));
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [total]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* ── Desktop ──────────────────────────────────────────────────────── */}
      <div className="hidden lg:grid lg:grid-cols-[210px_1fr] lg:gap-6">
        <ArcList active={active} onSelect={scrollTo} paused={paused} />
        <div className="min-w-0">
          <SlidePanel slide={SLIDES[active]} />
        </div>
      </div>

      {/* ── Mobile ───────────────────────────────────────────────────────── */}
      <div className="lg:hidden">
        <div
          ref={trackRef}
          className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          style={{ scrollbarWidth: 'none' }}
          aria-roledescription="carousel"
          aria-label="Project explainer panels"
        >
          {SLIDES.map((slide, index) => (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${total}: ${slide.label}`}
              aria-hidden={index !== active}
              className="w-full shrink-0 snap-center snap-always"
            >
              <MobileSlide slide={slide} />
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Carousel slides">
            {SLIDES.map((slide, i) => (
              <button
                key={slide.id}
                role="tab"
                type="button"
                aria-selected={i === active}
                aria-label={`Go to slide ${i + 1}: ${slide.label}`}
                onClick={() => scrollTo(i)}
                className={[
                  'h-1.5 rounded-full transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                  i === active
                    ? 'w-5 bg-foreground'
                    : 'w-1.5 bg-foreground/25 hover:bg-foreground/50',
                ].join(' ')}
              />
            ))}
          </div>
          <span className="editorial-label tabular-nums text-muted-foreground">
            {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
}
