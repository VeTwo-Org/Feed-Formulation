import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Scale,
  Sprout,
  Wheat,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SpeciesExplorer } from "@/components/SpeciesExplorer";
import { FieldGuidePlate } from "@/components/FieldGuidePlate";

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
    <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
      <section className="grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-20 lg:pb-24">
        <div>
          <h1 className="hero-rise font-display text-[clamp(2.85rem,6vw,5.2rem)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance">
            Build the right ration{" "}
            <span className="font-normal text-accent italic">
              for every animal.
            </span>
          </h1>

          <p className="hero-rise-delay mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Explore species-specific formulation pages, compare nutritional
            priorities, and move from animal requirements to a practical feed
            programme.
          </p>

          <div className="hero-rise-delay mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="#species">
                Browse species
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#approach">How it works</Link>
            </Button>
            <Link
              href="/learn"
              className="link-underline inline-flex items-center gap-2 px-2 py-2 text-sm font-medium text-foreground"
            >
              <BookOpen className="size-4" aria-hidden />
              Learning hub
            </Link>
          </div>

          <p className="hero-rise-delay editorial-label mt-10 border-t border-border pt-5 text-muted-foreground">
            Horse · Dairy · Beef · Sheep · Goat · Layer · Broiler · Rabbit
          </p>
        </div>

        <FieldGuidePlate />
      </section>

      <section
        id="species"
        className="scroll-mt-24 border-t border-foreground/20 pt-12"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
              Choose a species
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Open a species page to see its nutritional focus, feed types, and
              formulation priorities.
            </p>
          </div>
          <p className="editorial-label shrink-0 text-muted-foreground">
            Index · 8 entries
          </p>
        </div>

        <SpeciesExplorer />
      </section>

      <section
        id="approach"
        className="mt-20 scroll-mt-24 border-t border-foreground/20 pt-12 lg:mt-24"
      >
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
              How formulation works
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              A practical workflow moves from animal requirements to a
              defensible feed recommendation.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Open a workflow guide to follow the calculations, validation
              rules, and data provenance behind each stage.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/learn">
                <BookOpen className="size-4" aria-hidden />
                Open learning hub
              </Link>
            </Button>
          </div>

          <ol className="border-t border-foreground/20">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="grid grid-cols-[auto_1fr] gap-5 border-b border-border py-7 sm:gap-8"
                >
                  <span
                    className="font-display text-4xl leading-none font-normal text-accent italic sm:text-5xl"
                    aria-hidden
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">
                        <span className="sr-only">Step {index + 1}: </span>
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="paper-panel mt-14 p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center border border-border bg-secondary/60 text-accent">
                  <Wheat className="size-5" aria-hidden />
                </span>
                <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">
                  Data foundation
                </h3>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Built on the VetTwo feed-data packages for horse, dairy, beef,
                goat, sheep, poultry, and rabbit, with requirements and feed
                catalogs per species.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
              <Button asChild variant="outline" size="sm">
                <Link href="/#species">Explore species</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/learn">
                  Start learning
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
