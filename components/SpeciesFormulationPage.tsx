import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";

import { getFormulationData } from "@/lib/formulation";
import type { Species } from "@/lib/species";
import { FormulationTable } from "@/components/FormulationTable";
import { Button } from "@/components/ui/button";

interface SpeciesFormulationPageProps {
  species: Species;
}

/**
 * Sub-page for one species: species header plus the species' formulation
 * table (feeds with the species' own parameters).
 */
export function SpeciesFormulationPage({ species }: SpeciesFormulationPageProps) {
  const feeds = getFormulationData(species.route);
  const hasFeeds = feeds !== undefined && Object.keys(feeds).length > 0;

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 lg:py-12">
      <Link
        href={`/${species.route}`}
        className="link-underline inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to {species.name}
      </Link>

      <section className="mt-8">
        <h1 className="hero-rise font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.96] font-semibold tracking-[-0.035em] text-balance">
          {species.name} formulation
        </h1>
        <p className="hero-rise mt-3 font-display text-xl leading-snug text-muted-foreground italic sm:text-2xl">
          {species.scientificName}
        </p>
        <p className="hero-rise-delay mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {species.description}
        </p>
        <Button asChild className="mt-5">
          <Link href={`/${species.route}/formulation/start`}>
            <Plus className="size-4" aria-hidden />
            Start mock formulation
          </Link>
        </Button>
      </section>

      {hasFeeds && feeds ? (
        <FormulationTable speciesName={species.name} feeds={feeds} />
      ) : (
        <p className="paper-panel mt-10 p-6 text-sm leading-relaxed text-muted-foreground">
          No feed catalog has been published for {species.name} yet. The
          formulation table will appear here once feed data is available.
        </p>
      )}
    </div>
  );
}
