import Link from "next/link";
import { ArrowLeft, Info, Wheat } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SpeciesCard } from "@/components/SpeciesCard";
import {
  accentColors,
  accentStyles,
  speciesList,
  type Species,
} from "@/lib/species";

export function SpeciesView({ species }: { species: Species }) {
  const accent = accentStyles[species.accent];
  const accentColor = accentColors[species.accent];
  const index = speciesList.findIndex((item) => item.route === species.route) + 1;
  const otherSpecies = speciesList.filter((item) => item.route !== species.route);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 lg:py-12">
      <Link
        href="/"
        className="link-underline inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All species
      </Link>

      <section className="mt-8 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div>
          <h1 className="hero-rise font-display text-[clamp(2.8rem,5.5vw,4.8rem)] leading-[0.96] font-semibold tracking-[-0.035em] text-balance">
            {species.name}
          </h1>
          <p className="hero-rise mt-3 font-display text-xl leading-snug text-muted-foreground italic sm:text-2xl">
            {species.scientificName}
          </p>

          <div className="hero-rise mt-5 flex flex-wrap items-center gap-3">
            <Badge
              variant="outline"
              className={`border-transparent px-2.5 py-1 text-[11px] normal-case tracking-normal ${accent.chip}`}
            >
              {species.category}
            </Badge>
            <span className="editorial-label text-muted-foreground">
              Species {String(index).padStart(2, "0")} /{" "}
              {String(speciesList.length).padStart(2, "0")}
            </span>
          </div>

          <p className="hero-rise-delay mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {species.description}
          </p>
        </div>

        <SpeciesPlate species={species} accentColor={accentColor} index={index} />
      </section>

      <dl className="mt-12 grid border-y border-foreground/20 sm:grid-cols-3">
        {species.facts.map((fact, factIndex) => (
          <div
            key={fact.label}
            className={
              factIndex > 0
                ? "border-t border-border py-5 sm:border-t-0 sm:border-l sm:px-6"
                : "py-5 sm:pr-6"
            }
          >
            <dt className="editorial-label text-muted-foreground">
              {fact.label}
            </dt>
            <dd className="mt-2 font-display text-xl leading-snug font-medium">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-14 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Formulation focus
          </h2>
          <ul className="mt-6 border-t border-border">
            {species.focus.map((item) => (
              <li key={item} className="flex gap-4 border-b border-border py-5">
                <span
                  className="mt-2.5 size-2 shrink-0 rotate-45"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden
                />
                <p className="text-[1.05rem] leading-relaxed">{item}</p>
              </li>
            ))}
          </ul>
        </div>

        <aside className="paper-panel p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span
              className="flex size-9 items-center justify-center border border-border bg-secondary/60"
              style={{ color: accentColor }}
            >
              <Wheat className="size-4" aria-hidden />
            </span>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">
              Feed types
            </h2>
          </div>

          <ul className="mt-5 space-y-3">
            {species.feedTypes.map((feed) => (
              <li
                key={feed}
                className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-muted-foreground"
              >
                <span
                  className="mt-2 size-1.5 shrink-0"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden
                />
                {feed}
              </li>
            ))}
          </ul>

          <div className="mt-7 border-t border-border pt-5">
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Info className="size-4 shrink-0 text-accent" aria-hidden />
              Before building a ration
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Use this page as the species reference before building a ration.
              Final formulations depend on local feed composition, animal data,
              and cost constraints.
            </p>
          </div>

          <Link
            href={`/${species.route}/formulation`}
            className="link-underline mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-accent"
          >
            Formulation table
          </Link>
        </aside>
      </section>

      <section className="mt-20 border-t border-foreground/20 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
              More species
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Explore another animal&apos;s formulation priorities.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/">Browse all species</Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {otherSpecies.map((other) => (
            <SpeciesCard key={other.route} species={other} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SpeciesPlate({
  species,
  accentColor,
  index,
}: {
  species: Species;
  accentColor: string;
  index: number;
}) {
  const Icon = species.icon;

  return (
    <figure className="paper-panel hero-rise-late relative overflow-hidden p-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="editorial-label text-muted-foreground">
          Specimen {String(index).padStart(2, "0")}
        </span>
        <span className="editorial-label text-muted-foreground">
          {species.category}
        </span>
      </div>

      <div className="relative mt-4 flex aspect-[4/3] items-center justify-center overflow-hidden border border-border bg-card">
        <div className="pointer-events-none absolute inset-3 border border-border/70" />
        <div className="pointer-events-none absolute top-3 left-3 size-3.5 border-t border-l border-foreground/35" />
        <div className="pointer-events-none absolute top-3 right-3 size-3.5 border-t border-r border-foreground/35" />
        <div className="pointer-events-none absolute bottom-3 left-3 size-3.5 border-b border-l border-foreground/35" />
        <div className="pointer-events-none absolute right-3 bottom-3 size-3.5 border-r border-b border-foreground/35" />

        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          <defs>
            <pattern
              id="species-plate-grid"
              width="26"
              height="26"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M26 0H0V26"
                fill="none"
                stroke="var(--foreground)"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="url(#species-plate-grid)" />
          <circle
            cx="200"
            cy="150"
            r="116"
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <circle
            cx="200"
            cy="150"
            r="92"
            fill="none"
            stroke="var(--foreground)"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          <line
            x1="200"
            y1="18"
            x2="200"
            y2="282"
            stroke="var(--foreground)"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <line
            x1="42"
            y1="150"
            x2="358"
            y2="150"
            stroke="var(--foreground)"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <circle
            cx="200"
            cy="150"
            r="74"
            fill={accentColor}
            fillOpacity="0.07"
          />
          <path
            d="M200 22v12M200 266v12M50 150h12M338 150h12"
            stroke={accentColor}
            strokeOpacity="0.5"
            strokeWidth="1"
          />
        </svg>

        <span
          className="relative flex size-28 items-center justify-center rounded-full border bg-background/80"
          style={{ borderColor: accentColor, color: accentColor }}
        >
          <Icon className="size-12" strokeWidth={1.5} aria-hidden />
        </span>
      </div>

      <figcaption className="mt-4 flex items-start justify-between gap-4">
        <p className="font-display text-lg leading-snug text-muted-foreground italic">
          {species.scientificName}
        </p>
        <span className="editorial-label mt-1 shrink-0 text-muted-foreground">
          {species.shortName}
        </span>
      </figcaption>
    </figure>
  );
}
