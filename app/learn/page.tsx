//==========================================================================================//
//  Learning Hub — Workflow Index                                                           //
//  Entry point for the educational web experience. Lists all publishable workflows.        //
//==========================================================================================//

import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, Home, Microscope, Scale } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';

const WORKFLOWS = [
  {
    id: 'ANIMAL_STATUS',
    title: 'Animal Status Resolution',
    domain: 'Animal Status',
    description:
      "Resolve an animal's nutritional status from species, age, weight, and production stage. Supports horse with built-in resolver.",
    icon: Microscope,
    steps: 7,
    levels: ['overview', 'standard', 'deep-dive'] as const,
    species: ['horse'],
    // This is the logical entry point before NUTRIENT_REQUIREMENTS
    recommended: true,
  },
  {
    id: 'NUTRIENT_REQUIREMENTS',
    title: 'Nutrient Requirements Resolution',
    domain: 'Nutrition',
    description:
      'Look up nutrient requirements for all seven species. Handles weight-based lookups, units, and species-specific data gaps.',
    icon: Scale,
    steps: 3,
    levels: ['overview', 'standard', 'deep-dive'] as const,
    species: ['horse', 'dairy', 'beef', 'goat', 'sheep', 'rabbit', 'poultry'],
    recommended: false,
  },
  {
    id: 'HORSE_DFI',
    title: 'Horse Daily Feed Intake',
    domain: 'Consumption',
    description:
      'Calculate daily feed intake range for horses from consumption percentage and body weight using the DFI formula.',
    icon: Calculator,
    steps: 4,
    levels: ['overview', 'standard', 'deep-dive'] as const,
    species: ['horse'],
    recommended: false,
  },
];

const GUIDE_STEPS = [
  {
    value: 'level',
    title: '1. Choose a level',
    body: 'Overview for orientation, Standard for step-by-step detail, Deep Dive for implementation references and provenance.',
  },
  {
    value: 'diagram',
    title: '2. Follow the diagram',
    body: 'Each workflow opens with an SVG diagram showing the execution flow. Click nodes to jump to step explanations.',
  },
  {
    value: 'formulas',
    title: '3. Study formulas and traces',
    body: 'Worked calculations show symbol definitions, substitutions, and intermediate results. Runtime traces show actual execution data where available.',
  },
];

export const metadata = {
  title: 'Learning — Nutrix',
  description:
    'Educational workflow guides for animal feed formulation: animal status, nutrient requirements, and daily feed intake.',
};

export default function LearningHub() {
  return (
    <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 py-8 sm:px-8 lg:py-12">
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
            <BreadcrumbPage>Learning hub</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="hero-rise mt-10 max-w-4xl">
        <h1 className="font-display text-[clamp(2.8rem,5.5vw,4.8rem)] leading-[0.96] font-semibold tracking-[-0.035em] text-balance">
          Learn feed formulation <span className="font-normal text-accent italic">workflows</span>
        </h1>
        <p className="reading-column mt-5 text-lg leading-relaxed text-muted-foreground">
          Step-by-step educational guides for each feed formulation workflow. Every page is
          generated from verified canonical definitions, with formulas, data provenance, and
          optional runtime trace evidence.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline">
            <Link href="/#species">Browse species</Link>
          </Button>
          <Link
            href="/"
            className="link-underline inline-flex items-center gap-2 px-2 py-2 text-sm font-medium"
          >
            Back to home
          </Link>
        </div>
      </header>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
        <section aria-labelledby="workflow-index">
          <div className="flex items-end justify-between gap-4 border-b border-foreground/20 pb-4">
            <h2
              id="workflow-index"
              className="font-display text-2xl font-semibold tracking-[-0.015em] sm:text-3xl"
            >
              Workflow guides
            </h2>
            <span className="editorial-label shrink-0 text-muted-foreground">
              {WORKFLOWS.length} published
            </span>
          </div>

          <ol>
            {WORKFLOWS.map((wf) => (
              <WorkflowRow key={wf.id} wf={wf} />
            ))}
          </ol>
        </section>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="paper-panel p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center border border-border bg-secondary/60 text-accent">
                <BookOpen className="size-4" aria-hidden />
              </span>
              <h2 className="font-display text-2xl leading-tight font-semibold tracking-[-0.015em]">
                How to use these guides
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Each workflow page is organised the same way, so you can move between guides without
              relearning the layout.
            </p>

            {/*
              All three items pre-expanded — the content is short (one sentence
              each) and collapsing it hides orientation help from new students.
              Using Accordion type="multiple" with all values open by default.
            */}
            <Accordion
              type="multiple"
              defaultValue={GUIDE_STEPS.map((s) => s.value)}
              className="mt-5 border-t border-border"
            >
              {GUIDE_STEPS.map((step) => (
                <AccordionItem
                  key={step.value}
                  value={step.value}
                  className="border-b border-border"
                >
                  <AccordionTrigger className="py-4 text-left font-display text-base font-medium hover:no-underline">
                    {step.title}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <p className="mt-5 px-1 text-xs leading-relaxed text-muted-foreground">
            Web and PDF study guides share one publishing model, so every formula, source, and trace
            stays consistent across formats.
          </p>
        </aside>
      </div>
    </div>
  );
}

function WorkflowRow({ wf }: { wf: (typeof WORKFLOWS)[number] }) {
  const Icon = wf.icon;

  return (
    <li className="group border-b border-border py-8">
      <div className="grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-start">
        <span className="flex size-11 items-center justify-center border border-border bg-secondary/50 text-accent transition-colors group-hover:border-accent/50">
          <Icon className="size-5" strokeWidth={1.75} aria-hidden />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="editorial-label text-accent">{wf.domain}</span>
            <span className="text-muted-foreground/40" aria-hidden>
              /
            </span>
            <span className="editorial-label text-muted-foreground">{wf.steps} steps</span>
            {/* "Start here" signal for the recommended entry-point workflow */}
            {wf.recommended && (
              <span className="editorial-label rounded-[2px] border border-accent/35 bg-accent/8 px-2 py-0.5 text-accent">
                Start here
              </span>
            )}
          </div>

          <h3 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-[-0.02em] sm:text-3xl">
            <Link
              href={`/learn/${wf.id}`}
              className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4"
            >
              {wf.title}
            </Link>
          </h3>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {wf.description}
          </p>

          {/* Level chips are now links — users can jump to a specific depth */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {wf.levels.map((level) => (
              <Link
                key={level}
                href={`/learn/${wf.id}${level !== 'overview' ? `?level=${level}` : ''}`}
                className="border border-border px-2 py-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {level.replace('-', ' ')}
              </Link>
            ))}
          </div>
        </div>

        <Button asChild variant="outline" size="sm" className="mt-1 w-fit sm:justify-self-end">
          <Link href={`/learn/${wf.id}`}>
            Open workflow
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </Button>
      </div>
    </li>
  );
}
