'use client';

import { useEffect, useId, useRef, useState } from 'react';

/*
 * EnginePlate
 *
 * Animated hero plate that explains how the formulation engine turns three
 * real horse feeds into validated coefficients and generated table rows.
 * Every value shown is taken from the documented 500 kg adult_average horse
 * example (docs/engine/phases/phase-06-as-fed-normalization.md and
 * phase-07-nutrient-coefficient-generation.md); nothing is fabricated.
 *
 * Motion is CSS-driven: cards highlight in order, a pulse travels the
 * connectors, and the generated table rows sweep in. The loop pauses when the
 * plate leaves the viewport or the tab is hidden, and the global
 * prefers-reduced-motion rule renders the complete static plate.
 */

const ARIA_LABEL =
  'Animated plate of the formulation engine. Inputs: a 500 kg adult_average horse with alfalfa hay, oats grain, and limestone. The model has 3 variables and 3 constraints: DFI 7.5 to 10 kg/day, CP at least 630 g/day, DE at least 16.7 Mcal/day. HiGHS solves to optimal with verified constraints and generates the as-fed coefficient table: alfalfa hay 180 g/kg CP and 2.24 Mcal/kg DE; oats grain 118 g/kg CP and 2.85 Mcal/kg DE; limestone 0 and 0.';

export function EnginePlate() {
  const gridId = useId();
  const figureRef = useRef<HTMLElement | null>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const node = figureRef.current;
    if (!node) return;

    let onScreen = true;
    const sync = () => setPlaying(onScreen && !document.hidden);

    const observer = new IntersectionObserver(
      (entries) => {
        onScreen = entries[0]?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <figure
      ref={figureRef}
      data-play={playing ? 'on' : 'off'}
      className="engine-plate paper-panel hero-rise-late relative w-full overflow-hidden p-4 sm:p-5"
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="editorial-label text-muted-foreground">Plate I</span>
        <span className="editorial-label text-muted-foreground">Engine · table generation</span>
      </div>

      <div className="relative mt-4 overflow-hidden border border-border bg-[color-mix(in_oklch,var(--card),var(--background)_35%)]">
        {/* Corner registration marks */}
        <div className="pointer-events-none absolute inset-3 border border-border/70" />
        <div className="pointer-events-none absolute top-3 left-3 size-4 border-t border-l border-foreground/35" />
        <div className="pointer-events-none absolute top-3 right-3 size-4 border-t border-r border-foreground/35" />
        <div className="pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-foreground/35" />
        <div className="pointer-events-none absolute right-3 bottom-3 size-4 border-r border-b border-foreground/35" />

        <svg
          viewBox="0 0 520 500"
          role="img"
          aria-label={ARIA_LABEL}
          className="relative block h-auto w-full"
        >
          <defs>
            <pattern id={gridId} width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M32 0H0V32"
                fill="none"
                stroke="var(--foreground)"
                strokeOpacity="0.06"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="520" height="500" fill={`url(#${gridId})`} />

          {/* ── Stage 01 · Inputs ─────────────────────────────────────── */}
          <rect className="ep-card" x="20" y="24" width="480" height="104" />
          <rect
            className="ep-card-highlight ep-anim ep-hl-1"
            x="20"
            y="24"
            width="480"
            height="104"
          />
          <text className="ep-stage-label" x="36" y="47">
            01
          </text>
          <text className="ep-stage-label ep-stage-label-strong" x="58" y="47">
            Inputs
          </text>
          <text className="ep-stage-label" x="484" y="47" textAnchor="end">
            Request · horse
          </text>
          <line className="ep-divider" x1="20" y1="58" x2="500" y2="58" />

          <text className="ep-sans ep-title" x="36" y="82">
            500 kg horse
          </text>
          <text className="ep-inline-mono" x="166" y="82">
            adult_average
          </text>

          <g>
            <rect className="ep-chip" x="36" y="91" width="90" height="24" rx="2" />
            <text className="ep-chip-text" x="45" y="107">
              Alfalfa hay
            </text>

            <rect className="ep-chip" x="134" y="91" width="84" height="24" rx="2" />
            <text className="ep-chip-text" x="143" y="107">
              Oats grain
            </text>

            <rect className="ep-chip" x="226" y="91" width="78" height="24" rx="2" />
            <text className="ep-chip-text" x="235" y="107">
              Limestone
            </text>
          </g>

          <text className="ep-inline-mono ep-inline-mono-small" x="484" y="107" textAnchor="end">
            as-fed · kg/day
          </text>

          {/* Connector 01 → 02 */}
          <line className="ep-connector" x1="260" y1="128" x2="260" y2="150" />
          <path className="ep-arrow" d="M256 146l4 4 4-4" />
          <text className="ep-connector-label" x="272" y="144">
            validate · normalize
          </text>
          <circle className="ep-pulse ep-anim ep-pulse-1" cx="260" cy="128" r="2.5" />

          {/* ── Stage 02 · Engine model ──────────────────────────────── */}
          <rect className="ep-card" x="20" y="152" width="480" height="152" />
          <rect
            className="ep-card-highlight ep-anim ep-hl-2"
            x="20"
            y="152"
            width="480"
            height="152"
          />
          <text className="ep-stage-label" x="36" y="175">
            02
          </text>
          <text className="ep-stage-label ep-stage-label-strong" x="58" y="175">
            Engine model
          </text>
          <text className="ep-stage-label" x="484" y="175" textAnchor="end">
            3 variables · 3 constraints
          </text>
          <line className="ep-divider" x1="20" y1="186" x2="500" y2="186" />

          <line className="ep-divider" x1="186" y1="197" x2="186" y2="251" />
          <line className="ep-divider" x1="334" y1="197" x2="334" y2="251" />

          <text className="ep-constraint-label" x="111" y="205" textAnchor="middle">
            DFI
          </text>
          <text className="ep-constraint-value" x="111" y="231" textAnchor="middle">
            7.5–10
          </text>
          <text className="ep-constraint-sub" x="111" y="249" textAnchor="middle">
            kg/day · range
          </text>

          <text className="ep-constraint-label" x="260" y="205" textAnchor="middle">
            CP
          </text>
          <text className="ep-constraint-value" x="260" y="231" textAnchor="middle">
            ≥ 630
          </text>
          <text className="ep-constraint-sub" x="260" y="249" textAnchor="middle">
            g/day · minimum
          </text>

          <text className="ep-constraint-label" x="409" y="205" textAnchor="middle">
            DE
          </text>
          <text className="ep-constraint-value" x="409" y="231" textAnchor="middle">
            ≥ 16.7
          </text>
          <text className="ep-constraint-sub" x="409" y="249" textAnchor="middle">
            Mcal/day · minimum
          </text>

          <line className="ep-divider" x1="36" y1="264" x2="484" y2="264" />
          <circle cx="42" cy="283" r="3" fill="var(--foreground)" />
          <text className="ep-status" x="53" y="287">
            HiGHS · optimal
          </text>
          <text className="ep-connector-label" x="484" y="286" textAnchor="end">
            verified constraints
          </text>

          {/* Connector 02 → 03 */}
          <line className="ep-connector" x1="260" y1="304" x2="260" y2="326" />
          <path className="ep-arrow" d="M256 322l4 4 4-4" />
          <text className="ep-connector-label" x="272" y="320">
            generate rows
          </text>
          <circle className="ep-pulse ep-anim ep-pulse-2" cx="260" cy="304" r="2.5" />

          {/* ── Stage 03 · Generated table ───────────────────────────── */}
          <rect className="ep-card" x="20" y="328" width="480" height="148" />
          <rect
            className="ep-card-highlight ep-anim ep-hl-3"
            x="20"
            y="328"
            width="480"
            height="148"
          />
          <text className="ep-stage-label" x="36" y="351">
            03
          </text>
          <text className="ep-stage-label ep-stage-label-strong" x="58" y="351">
            Generated table
          </text>
          <text className="ep-stage-label" x="484" y="351" textAnchor="end">
            Coefficients · as-fed
          </text>
          <line className="ep-divider" x1="20" y1="362" x2="500" y2="362" />

          <text className="ep-table-head" x="36" y="382">
            Feed
          </text>
          <text className="ep-table-head" x="392" y="382" textAnchor="end">
            CP g/kg
          </text>
          <text className="ep-table-head" x="484" y="382" textAnchor="end">
            DE Mcal/kg
          </text>
          <line className="ep-divider" x1="36" y1="390" x2="484" y2="390" />

          <rect className="ep-sweep ep-anim ep-sweep-1" x="36" y="392" width="448" height="22" />
          <text className="ep-feed-name" x="36" y="408">
            Alfalfa hay, early bloom
          </text>
          <text className="ep-data" x="392" y="408" textAnchor="end">
            180
          </text>
          <text className="ep-data" x="484" y="408" textAnchor="end">
            2.24
          </text>
          <line className="ep-divider" x1="36" y1="414" x2="484" y2="414" />

          <rect className="ep-sweep ep-anim ep-sweep-2" x="36" y="414" width="448" height="22" />
          <text className="ep-feed-name" x="36" y="430">
            Oats grain
          </text>
          <text className="ep-data" x="392" y="430" textAnchor="end">
            118
          </text>
          <text className="ep-data" x="484" y="430" textAnchor="end">
            2.85
          </text>
          <line className="ep-divider" x1="36" y1="436" x2="484" y2="436" />

          <rect className="ep-sweep ep-anim ep-sweep-3" x="36" y="436" width="448" height="22" />
          <text className="ep-feed-name" x="36" y="452">
            Limestone
          </text>
          <text className="ep-data" x="392" y="452" textAnchor="end">
            0
          </text>
          <text className="ep-data" x="484" y="452" textAnchor="end">
            0
          </text>
          <line className="ep-divider" x1="36" y1="458" x2="484" y2="458" />
        </svg>
      </div>

      <figcaption className="mt-4 flex items-start gap-3">
        <span className="editorial-label mt-0.5 shrink-0 text-accent">Fig. 1</span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A 500 kg <span className="font-mono text-[0.8rem]">adult_average</span> horse runs three
          feeds through normalization, HiGHS, and table generation.
        </p>
      </figcaption>
    </figure>
  );
}
