import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SpeciesCard } from '@/components/SpeciesCard';
import { accentStyles, speciesList, type Species } from '@/lib/species';

export function SpeciesView({ species }: { species: Species }) {
  const Icon = species.icon;
  const accent = accentStyles[species.accent];
  const otherSpecies = speciesList.filter((item) => item.route !== species.route);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All species
      </Link>

      <section className="mt-6 rounded-3xl border border-border p-6 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div
            className={`flex size-16 shrink-0 items-center justify-center rounded-3xl ${accent.icon}`}
          >
            <Icon className="size-8" aria-hidden />
          </div>
          <div className="min-w-0">
            <Badge variant="outline" className={accent.chip}>
              {species.category}
            </Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {species.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{species.scientificName}</p>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
              {species.description}
            </p>
          </div>
        </div>

        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {species.facts.map((fact) => (
            <div key={fact.label} className="rounded-2xl border border-border bg-background/70 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {fact.label}
              </dt>
              <dd className="mt-1 text-sm font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Formulation focus</h2>
          <ul className="mt-5 space-y-3">
            {species.focus.map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed"
              >
                <span className="mt-1 size-3 shrink-0 rounded-full bg-current opacity-60" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Feed types</h2>
          <ul className="mt-4 space-y-3">
            {species.feedTypes.map((feed) => (
              <li key={feed} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-current opacity-60" />
                {feed}
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-2xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
            Use this page as the species reference before building a ration. Final formulations
            depend on local feed composition, animal data, and cost constraints.
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">More species</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore another animal&apos;s formulation priorities.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/">Browse all species</Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {otherSpecies.map((other) => (
            <SpeciesCard key={other.route} species={other} />
          ))}
        </div>
      </section>
    </div>
  );
}
