import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { speciesList } from '@/lib/species';

const pipelineSteps = [
  { label: 'Request', sub: 'frozen input' },
  { label: 'Validate', sub: 'blocking checks' },
  { label: 'Normalize', sub: 'as-fed basis' },
  { label: 'Solve', sub: 'model + verify' },
];

const traceRows = [
  { step: 'Step', detail: 'actual execution' },
  { step: 'Formula', detail: 'substituted values' },
  { step: 'Provenance', detail: 'source + derived' },
];

function DataFoundationSvg() {
  const species = speciesList.slice(0, 8);
  return (
    <svg
      viewBox="0 0 360 118"
      role="img"
      aria-label="Eight species entries feed canonical feed, requirement, and constraint data into one shared formulation foundation."
      className="xp-svg block h-auto w-full"
    >
      {species.map((item, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        return (
          <g key={item.route}>
            <rect
              className="xp-data-node"
              x={6 + col * 88}
              y={8 + row * 30}
              width={80}
              height={22}
              rx="2"
              style={{ animationDelay: `${index * 0.3}s` }}
            />
            <text
              className="xp-node-label"
              x={6 + col * 88 + 40}
              y={8 + row * 30 + 14}
              textAnchor="middle"
            >
              {item.shortName}
            </text>
          </g>
        );
      })}

      <line className="xp-flow-line" x1="20" y1="78" x2="340" y2="78" />
      <rect className="xp-data-bar" x="6" y="88" width="348" height="22" rx="2" />
      <text className="xp-mono" x="180" y="102" textAnchor="middle">
        Canonical feeds · requirements · constraints
      </text>
    </svg>
  );
}

function PipelineSvg() {
  return (
    <svg
      viewBox="0 0 360 96"
      role="img"
      aria-label="A formulation request flows through validation, as-fed normalization, and the solved engine model."
      className="xp-svg block h-auto w-full"
    >
      {pipelineSteps.map((step, index) => (
        <g key={step.label}>
          <rect
            className="xp-pipe-box"
            x={4 + index * 90}
            y={18}
            width={80}
            height={30}
            rx="2"
            style={{ animationDelay: `${index * 0.7}s` }}
          />
          <text className="xp-sans-strong" x={44 + index * 90} y={37} textAnchor="middle">
            {step.label}
          </text>
          <text className="xp-mono" x={44 + index * 90} y={64} textAnchor="middle">
            {step.sub}
          </text>
          {index < pipelineSteps.length - 1 && (
            <>
              <line
                className="xp-flow-line"
                x1={88 + index * 90}
                y1={33}
                x2={90 + index * 90}
                y2={33}
              />
              <path className="xp-arrow" d={`M${84 + index * 90} 29l5 4-5 4`} />
            </>
          )}
        </g>
      ))}
      <line className="xp-flow-line" x1="20" y1="82" x2="340" y2="82" />
    </svg>
  );
}

function TraceSvg() {
  return (
    <svg
      viewBox="0 0 360 104"
      role="img"
      aria-label="Animated workflow learning rows show execution steps, formula substitutions, and data provenance."
      className="xp-svg block h-auto w-full"
    >
      {traceRows.map((row, index) => (
        <g key={row.step}>
          <rect
            className="xp-trace-row"
            x={6 + index * 12}
            y={8 + index * 32}
            width={348 - index * 24}
            height={24}
            rx="2"
            style={{ animationDelay: `${index * 0.9}s` }}
          />
          <circle
            className="xp-trace-dot"
            cx={22 + index * 12}
            cy={20 + index * 32}
            r={2.5}
            style={{ animationDelay: `${index * 0.9}s` }}
          />
          <text className="xp-sans-strong" x={34 + index * 12} y={24 + index * 32}>
            {row.step}
          </text>
          <text className="xp-mono" x={320 - index * 12} y={24 + index * 32} textAnchor="end">
            {row.detail}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ProjectExplainer() {
  return (
    <div className="grid gap-4">
      <article className="xp-card paper-panel p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="editorial-label text-muted-foreground">Card 01 · Data</span>
          <span className="editorial-label text-muted-foreground">8 species</span>
        </div>
        <div className="mt-3">
          <DataFoundationSvg />
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em]">
          Species data foundation
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Canonical feed catalogs, nutrient requirements, and constraints for each species stay
          separate and traceable.
        </p>
      </article>

      <article className="xp-card paper-panel p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="editorial-label text-muted-foreground">Card 02 · Pipeline</span>
          <span className="editorial-label text-muted-foreground">Request → result</span>
        </div>
        <div className="mt-3">
          <PipelineSvg />
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em]">
          Validated formulation path
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Requests are checked, normalized to as-fed units, solved, and reconstructed without
          zero-filling missing values.
        </p>
      </article>

      <article className="xp-card paper-panel p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="editorial-label text-muted-foreground">Card 03 · Trace</span>
          <Link
            href="/learn"
            className="link-underline inline-flex items-center gap-1 text-xs font-medium text-foreground"
          >
            Open learning hub
            <ArrowRight className="size-3" aria-hidden />
          </Link>
        </div>
        <div className="mt-3">
          <TraceSvg />
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em]">
          Steps, formulas, provenance
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Every workflow explains what ran, the substituted values, and where each number came from.
        </p>
      </article>
    </div>
  );
}
