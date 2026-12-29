import Link from 'next/link';
import { ArrowRight, BookOpen, Scale, Sprout, Wheat } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SpeciesExplorer } from '@/components/SpeciesExplorer';
import { HeroCarousel } from '@/components/HeroCarousel';
import { ProjectCarousel } from '@/components/ProjectCarousel';
import { BlinkingSquares } from '@/components/BlinkingSquares';
import { CipherReveal } from '@/components/CipherReveal';
import { getFormulationData } from '@/lib/formulation';
import { speciesList } from '@/lib/species';

export const metadata = {
  title: 'Nutrix',
  description:
    'Species-specific feed formulation pages for horse, dairy, beef, sheep, goat, poultry, and rabbit.',
};

const steps = [
  {
    icon: Sprout,
    title: 'Set the animal goal',
    body: 'Start with species, age, production stage, and the performance target you need to meet.',
  },
  {
    icon: Wheat,
    title: 'Choose the feed universe',
    body: 'Select forages, concentrates, and supplements that are realistic for the species and local feed supply.',
  },
  {
    icon: Scale,
    title: 'Balance and optimize',
    body: 'Meet nutrient requirements and constraints while weighing cost, intake, and feed availability.',
  },
];

export default function HomePage() {
  const feedAvailability = Object.fromEntries(
    speciesList.map((species) => [
      species.route,
      Object.keys(getFormulationData(species.route) ?? {}).length > 0,
    ])
  );

  return (
    <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 sm:px-8">
      <section className="relative isolate grid items-center gap-12 overflow-hidden pt-10 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-20 lg:pb-24">
        <BlinkingSquares
          className="absolute -inset-x-5 -inset-y-10 -z-10 text-foreground sm:-inset-x-8"
          gridSize={42}
          squareSize={0.42}
          minBrightness={0.3}
          twinkleSpeed={1.3}
          twinkleStrength={0.82}
          grouping={0.55}
          intensity={0.72}
          seed={11}
          fadeStart={0.16}
          fadeEnd={0.94}
          falloff={1.55}
        />
        <div>
          <h1 className="hero-rise font-display text-[clamp(2.85rem,6vw,5.2rem)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance">
            <CipherReveal
              segments={[
                { text: 'Build the right ration ' },
                {
                  text: 'for every animal.',
                  className: 'font-normal text-accent italic',
                },
              ]}
              duration={1500}
              scramble={420}
              rate={34}
              scrambleOpacity={0.42}
            />
          </h1>

          <p className="hero-rise-delay mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Explore species-specific formulation pages, compare nutritional priorities, and move
            from animal requirements to a practical feed programme.
          </p>

          {/* CTAs — primary dominant, secondaries grouped below */}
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
          </div>
          <div className="hero-rise-delay mt-1">
            <Link
              href="/learn"
              className="link-underline inline-flex items-center gap-2 px-2 py-2 text-sm font-medium text-foreground"
            >
              <BookOpen className="size-4" aria-hidden />
              Learning hub
            </Link>
          </div>

          {/* Species chips — linked, scannable. Kept out of the entrance
              transform so the chip hit targets never shift under a click. */}
          <div
            className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-5"
            aria-label="Species index"
          >
            <span className="editorial-label mr-1 text-muted-foreground/60">Species:</span>
            {speciesList.map((species) => (
              <Link
                key={species.route}
                href={`/${species.route}`}
                className="editorial-label rounded-[2px] border border-border px-2.5 py-1 text-muted-foreground transition-colors duration-150 hover:border-foreground/40 hover:text-foreground"
              >
                {species.shortName}
              </Link>
            ))}
          </div>
        </div>

        <HeroCarousel />
      </section>

      <section id="species" className="scroll-mt-28 border-t border-foreground/20 pt-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
              Choose a species
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Open a species page to see its nutritional focus, feed types, and formulation
              priorities.
            </p>
          </div>
          <p className="editorial-label shrink-0 text-muted-foreground">Index · 8 entries</p>
        </div>

        <SpeciesExplorer feedAvailability={feedAvailability} />
      </section>

      <section
        id="engine"
        className="mt-20 scroll-mt-28 border-t border-foreground/20 pt-12 lg:mt-24"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
              Inside the project
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Follow one formulation request from canonical species data through validation,
              normalization, solving, and verified output — with every number traceable.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/learn">
              <BookOpen className="size-4" aria-hidden />
              Explore workflow guides
            </Link>
          </Button>
        </div>

        <div className="mt-10">
          <ProjectCarousel />
        </div>
      </section>

      <section
        id="approach"
        className="mt-20 scroll-mt-28 border-t border-foreground/20 pt-12 lg:mt-24"
      >
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.025em] sm:text-5xl">
              How formulation works
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              A practical workflow moves from animal requirements to a defensible feed
              recommendation.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Open a workflow guide to follow the calculations, validation rules, and data
              provenance behind each stage.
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
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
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
                Built on the VetTwo feed-data packages for horse, dairy, beef, goat, sheep, poultry,
                and rabbit, with requirements and feed catalogs per species.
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
