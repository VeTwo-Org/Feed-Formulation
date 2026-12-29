import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { AnimatedLayout, type CollectionItem } from '@/components/ui/animated-layout';
import { getFormulationData } from '@/lib/formulation';
import {
  formulationReadinessLabels,
  getFormulationReadiness,
  getFormulationStudioHref,
  speciesList,
} from '@/lib/species';

/**
 * Formulation start page: choose a species, then enter its dedicated studio.
 * Readiness labels and feed counts come from the canonical species/feed data.
 */
export function FormulationStartPage() {
  const items: CollectionItem[] = speciesList.map((species) => {
    const feeds = getFormulationData(species.route);
    const feedCount = Object.keys(feeds ?? {}).length;
    const readiness = getFormulationReadiness(species.route, feedCount > 0);
    const hasFeeds = feedCount > 0;

    return {
      id: species.route,
      title: species.name,
      subtitle: hasFeeds
        ? `${species.category} · ${feedCount} feeds in catalog`
        : 'No feed catalog yet',
      badge: formulationReadinessLabels[readiness],
      image: species.image.src,
      icon: <species.icon className="size-3 text-primary/70 shrink-0" aria-hidden />,
      action: (
        <Link
          href={getFormulationStudioHref(species.route)}
          aria-label={`Open ${species.name} formulation studio`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:border-foreground/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          Open studio
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      ),
    };
  });

  return (
    <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 py-8 sm:px-8 lg:py-12">
      <section className="border-b border-foreground/20 pb-10">
        <h1 className="hero-rise font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.96] font-semibold tracking-[-0.035em] text-balance">
          Choose a species to formulate
        </h1>
        <p className="hero-rise-delay mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Every species opens in its own formulation studio with its canonical feed catalog and
          parameters. Pick the animal you want to formulate for to continue.
        </p>
      </section>

      <section className="mt-10" aria-label="Formulation studios">
        <AnimatedLayout
          items={items}
          defaultView="card"
          heading="Formulation studios"
          meta={`Index · ${speciesList.length} species`}
          className="max-w-[var(--content-max-width)]"
        />
      </section>
    </div>
  );
}
