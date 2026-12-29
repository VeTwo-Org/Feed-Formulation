import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Home, Info, Wheat } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { SpeciesCard } from '@/components/SpeciesCard';
import { getFormulationData } from '@/lib/formulation';
import {
  accentColors,
  accentStyles,
  formulationReadinessLabels,
  getFormulationCtaLabel,
  getFormulationReadiness,
  getFormulationStudioHref,
  speciesList,
  type Species,
} from '@/lib/species';

export function SpeciesView({ species }: { species: Species }) {
  const accent = accentStyles[species.accent];
  const accentColor = accentColors[species.accent];
  const hasFeedData = Object.keys(getFormulationData(species.route) ?? {}).length > 0;
  const readiness = getFormulationReadiness(species.route, hasFeedData);
  const index = speciesList.findIndex((item) => item.route === species.route) + 1;

  // Cap "More species" to 3 cards to keep page length reasonable
  const otherSpecies = speciesList.filter((item) => item.route !== species.route).slice(0, 3);
  const totalOthers = speciesList.length - 1;

  return (
    <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 py-8 sm:px-8 lg:py-12">
      {/* Breadcrumb — orientation for direct-landing visitors */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/" className="inline-flex items-center gap-1.5">
                <Home className="size-3.5" aria-hidden />
                Home
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{species.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Legacy back-link kept for keyboard/screen-reader users who prefer it */}
      <Link
        href="/"
        className="link-underline mt-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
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
            <Badge variant="outline" className="normal-case tracking-normal">
              {formulationReadinessLabels[readiness]}
            </Badge>
            <span className="editorial-label text-muted-foreground">
              Species {String(index).padStart(2, '0')} /{' '}
              {String(speciesList.length).padStart(2, '0')}
            </span>
          </div>

          <p className="hero-rise-delay reading-column mt-6 text-lg leading-relaxed text-muted-foreground">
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
                ? 'border-t border-border py-5 sm:border-t-0 sm:border-l sm:px-6'
                : 'py-5 sm:pr-6'
            }
          >
            <dt className="editorial-label text-muted-foreground">{fact.label}</dt>
            <dd className="mt-2 font-display text-xl leading-snug font-medium">{fact.value}</dd>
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

        {/* Feed types aside — sticky on desktop so the CTA stays reachable while scrolling focus list */}
        <aside className="paper-panel h-fit p-6 sm:p-8 lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-center gap-3">
            <span
              className="flex size-9 items-center justify-center border border-border bg-secondary/60"
              style={{ color: accentColor }}
            >
              <Wheat className="size-4" aria-hidden />
            </span>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">Feed types</h2>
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
              Use this page as the species reference before building a ration. Final formulations
              depend on local feed composition, animal data, and cost constraints.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/formulation"
              className="link-underline inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-accent"
            >
              All formulation studios
            </Link>
            <Button asChild size="sm">
              <Link href={getFormulationStudioHref(species.route)}>
                {getFormulationCtaLabel(species.route)}
              </Link>
            </Button>
          </div>
        </aside>
      </section>

      {/* More species — capped at 3 to keep page length reasonable */}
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
            <Link href="/">Browse all {totalOthers + 1} species</Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {otherSpecies.map((other) => (
            <SpeciesCard
              key={other.route}
              species={other}
              hasFeedData={Object.keys(getFormulationData(other.route) ?? {}).length > 0}
            />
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
  return (
    <figure className="paper-panel hero-rise-late relative overflow-hidden p-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="editorial-label text-muted-foreground">
          Specimen {String(index).padStart(2, '0')}
        </span>
        <span className="editorial-label text-muted-foreground">{species.category}</span>
      </div>

      <div className="relative mt-4 aspect-[4/3] overflow-hidden border border-border bg-card">
        <Image
          src={species.image.src}
          alt={species.image.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 40vw"
          className="object-cover"
          priority
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
        <div
          className="pointer-events-none absolute inset-3 border mix-blend-screen"
          style={{
            borderColor: `color-mix(in oklch, ${accentColor} 70%, white)`,
          }}
        />
        <div className="pointer-events-none absolute top-3 left-3 size-3.5 border-t border-l border-white/80" />
        <div className="pointer-events-none absolute top-3 right-3 size-3.5 border-t border-r border-white/80" />
        <div className="pointer-events-none absolute bottom-3 left-3 size-3.5 border-b border-l border-white/80" />
        <div className="pointer-events-none absolute right-3 bottom-3 size-3.5 border-r border-b border-white/80" />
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
