import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { MockFormulationBuilder } from "@/components/MockFormulationBuilder";
import { ValidatedFormulationBuilder } from "@/components/ValidatedFormulationBuilder";
import { Badge } from "@/components/ui/badge";
import { getFormulationData } from "@/lib/formulation";
import type { Species } from "@/lib/species";

export function SpeciesFormulationStartPage({
  species,
}: {
  species: Species;
}) {
  const availableFeeds = Object.keys(getFormulationData(species.route) ?? {});

  const isHorse = species.route === "Horse";

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-8 sm:px-8 lg:py-12">
      <Link
        href={`/${species.route}/formulation`}
        className="link-underline inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to {species.name} feed catalog
      </Link>

      <section className="mt-8 max-w-4xl">
        <div className="hero-rise flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.96] font-semibold tracking-[-0.035em] text-balance">
            Start a {species.name.toLowerCase()} formulation
          </h1>
          <Badge variant="outline" className="normal-case tracking-normal">
            {isHorse ? "Validated" : "Demo workspace"}
          </Badge>
        </div>
        <p className="hero-rise mt-3 font-display text-xl leading-snug text-muted-foreground italic sm:text-2xl">
          {species.scientificName}
        </p>
        <p className="hero-rise-delay mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {isHorse
            ? "Enter animal details and add feeds. Business input validation runs before any calculation."
            : "Enter basic animal details and add feeds from this species' catalog to a local draft. No nutrient balancing or ration recommendations are performed here."}
        </p>
      </section>

      {isHorse ? (
        <ValidatedFormulationBuilder
          speciesName={species.name}
          availableFeeds={availableFeeds}
        />
      ) : (
        <MockFormulationBuilder
          speciesName={species.name}
          availableFeeds={availableFeeds}
        />
      )}
    </div>
  );
}
