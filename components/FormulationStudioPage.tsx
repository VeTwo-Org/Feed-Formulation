import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react';

import { FormulationTable } from '@/components/FormulationTable';
import { FormulationStudioLayout } from '@/components/formulation-studio-layout';
import { MockFormulationBuilder } from '@/components/MockFormulationBuilder';
import { ValidatedFormulationBuilder } from '@/components/ValidatedFormulationBuilder';
import { Badge } from '@/components/ui/badge';
import { getFeedCatalogOptions, getFormulationData } from '@/lib/formulation';
import {
  formulationReadinessLabels,
  getFormulationReadiness,
  isEngineBackedSpecies,
  type Species,
} from '@/lib/species';

export function FormulationStudioPage({ species }: { species: Species }) {
  const feeds = getFormulationData(species.route) ?? {};
  const availableFeeds = Object.keys(feeds);
  const feedOptions = getFeedCatalogOptions(species.route);

  const engineBacked = isEngineBackedSpecies(species.route);
  const readiness = getFormulationReadiness(species.route, availableFeeds.length > 0);
  const Icon = species.icon;

  return (
    <FormulationStudioLayout title="Formulation workspace">
      <div className="mx-auto w-full max-w-[var(--content-max-width)]">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Link
            href="/formulation"
            className="link-underline inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Choose another species
          </Link>
          <Link
            href={`/${species.route}`}
            className="link-underline inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {species.name} reference
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <section className="mt-6 max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/60 text-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.02em]">
              {species.name} formulation studio
            </h1>
            <Badge variant="outline" className="normal-case tracking-normal">
              {formulationReadinessLabels[readiness]}
            </Badge>
          </div>
          <p className="mt-1 text-sm italic text-muted-foreground">{species.scientificName}</p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {engineBacked
              ? 'Enter animal details and add feeds from the canonical catalog. The server runs the formulation engine on an explicit feasibility-only path.'
              : "Enter basic animal details and add feeds from this species' catalog to a local draft."}
          </p>
        </section>

        {engineBacked ? (
          <ValidatedFormulationBuilder
            speciesName={species.name}
            availableFeeds={availableFeeds}
            feedOptions={feedOptions}
          />
        ) : (
          <MockFormulationBuilder speciesName={species.name} availableFeeds={availableFeeds} />
        )}

        <section className="mt-14 border-t border-foreground/20 pt-8">
          {availableFeeds.length > 0 ? (
            <details className="group">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 border-b border-border pb-4 transition-colors hover:text-foreground">
                <span className="font-display text-2xl font-semibold tracking-[-0.015em]">
                  Feed parameters reference
                </span>
                <span className="flex items-center gap-3 text-muted-foreground">
                  <span className="editorial-label">
                    {availableFeeds.length} feeds · {species.name}
                  </span>
                  <ChevronDown
                    className="size-4 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden
                  />
                </span>
              </summary>
              <FormulationTable speciesName={species.name} feeds={feeds} className="mt-4" />
            </details>
          ) : (
            <p className="paper-panel p-6 text-sm leading-relaxed text-muted-foreground">
              No feed catalog has been published for {species.name} yet. The feed parameters
              reference will appear here once feed data is available.
            </p>
          )}
        </section>
      </div>
    </FormulationStudioLayout>
  );
}
