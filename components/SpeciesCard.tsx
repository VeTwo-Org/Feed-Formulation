import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  formulationReadinessLabels,
  getFormulationCtaLabel,
  getFormulationReadiness,
  getFormulationStudioHref,
  type Species,
} from '@/lib/species';

export function SpeciesCard({
  species,
  hasFeedData = true,
}: {
  species: Species;
  hasFeedData?: boolean;
}) {
  const Icon = species.icon;
  const readiness = getFormulationReadiness(species.route, hasFeedData);
  // Surface the first key fact (e.g. "Diet: Forage + concentrates")
  const keyFact = species.facts[0];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-background transition-colors duration-200 hover:border-foreground/40">
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-muted">
        <Image
          src={species.image.src}
          alt={species.image.alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-2 border border-white/25 dark:border-black/20"
          aria-hidden
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="editorial-label inline-flex items-center gap-1.5 text-muted-foreground">
            <Icon className="size-3.5" aria-hidden />
            {species.category}
          </span>
          <span className="editorial-label shrink-0 text-muted-foreground">
            {formulationReadinessLabels[readiness]}
          </span>
        </div>

        <div className="flex-1">
          <h3 className="font-display text-[1.4rem] leading-tight font-semibold tracking-[-0.015em]">
            <Link
              href={`/${species.route}`}
              className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4"
            >
              {species.name}
            </Link>
          </h3>
          {/* Key fact — one line of measurable info */}
          {keyFact && (
            <p className="editorial-label mt-1.5 text-muted-foreground">
              {keyFact.label}: {keyFact.value}
            </p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{species.summary}</p>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:gap-4">
          {/* Primary CTA: view the species reference page */}
          <Button asChild className="h-10 flex-1 rounded-md px-5 text-sm">
            <Link href={`/${species.route}`}>
              View page
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </Button>
          {/* Secondary CTA: status-aware formulation entry */}
          <Button asChild variant="outline" className="h-10 flex-1 rounded-md px-4 text-sm">
            <Link href={getFormulationStudioHref(species.route)}>
              {getFormulationCtaLabel(species.route)}
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
