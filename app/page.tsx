import Link from "next/link";
import { Leaf, Scale, Sprout, Wheat, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SpeciesCard } from "@/components/SpeciesCard";
import { speciesList } from "@/lib/species";

export const metadata = {
  title: "Feed Formulation",
  description:
    "Species-specific feed formulation pages for horse, dairy, beef, sheep, goat, poultry, and rabbit.",
};

const steps = [
  {
    icon: Sprout,
    title: "Set the animal goal",
    body: "Start with species, age, production stage, and the performance target you need to meet.",
  },
  {
    icon: Wheat,
    title: "Choose the feed universe",
    body: "Select forages, concentrates, and supplements that are realistic for the species and local feed supply.",
  },
  {
    icon: Scale,
    title: "Balance and optimize",
    body: "Meet nutrient requirements and constraints while weighing cost, intake, and feed availability.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:py-20">
      <section className="text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <Leaf className="size-3.5" aria-hidden />
          Veterinary nutrition · Feed formulation
        </p>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          Build the right ration for every animal.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Explore species-specific formulation pages, compare nutritional
          priorities, and move from animal requirements to a practical feed
          programme.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="#species">
              Browse species
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="#approach">How it works</Link>
          </Button>
        </div>
      </section>

      <section id="species" className="mt-16 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Choose a species
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Open a species page to see its nutritional focus, feed types, and
          formulation priorities.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {speciesList.map((species) => (
            <Badge
              key={species.route}
              variant="outline"
              className="cursor-pointer hover:bg-accent transition-colors"
            >
              <Link href={`/${species.route}`}>{species.shortName}</Link>
            </Badge>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {speciesList.map((species) => (
            <SpeciesCard key={species.route} species={species} />
          ))}
        </div>
      </section>

      <section id="approach" className="mt-16 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          How formulation works
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          A practical workflow moves from animal requirements to a defensible
          feed recommendation.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </Card>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-3xl border border-border bg-muted/40 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-background text-muted-foreground">
              <Wheat className="size-5" aria-hidden />
            </span>
            <div>
              <h3 className="text-sm font-semibold">Data foundation</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Built on the VetTwo feed-data packages for horse, dairy, beef,
                goat, sheep, poultry, and rabbit, with requirements and feed
                catalogs per species.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/#species">Explore species</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
