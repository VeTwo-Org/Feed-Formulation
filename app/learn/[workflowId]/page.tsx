//==========================================================================================//
//  Workflow Learning Page                                                                  //
//  Renders a complete educational page for a workflow at a given explanation level.        //
//  Consumes the shared publishing model (W5) — single source of truth for Web and PDF.     //
//==========================================================================================//

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowLeft, Check, CircleAlert, TriangleAlert } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { LevelSwitcher } from '@/components/LevelSwitcher';
import type {
  FormulaPresentation,
  PublishingModel,
  StepPresentation,
  WorkflowId,
} from '@vetwo/feed-workflow-learning';
import { buildPublishingModel, listPublishableWorkflows } from '@vetwo/feed-workflow-learning';

const LEVEL_LABELS: Record<string, string> = {
  overview: 'Overview',
  standard: 'Standard',
  'deep-dive': 'Deep Dive',
};

const OPERATION_STYLES: Record<string, { dot: string; text: string }> = {
  validation: {
    dot: 'bg-chart-3',
    text: 'text-muted-foreground',
  },
  lookup: {
    dot: 'bg-chart-1',
    text: 'text-foreground',
  },
  calculation: {
    dot: 'bg-accent',
    text: 'text-accent',
  },
  orchestration: {
    dot: 'bg-chart-2',
    text: 'text-muted-foreground',
  },
  transformation: {
    dot: 'bg-chart-4',
    text: 'text-muted-foreground',
  },
  error: {
    dot: 'bg-destructive',
    text: 'text-destructive',
  },
};

const CATEGORY_STYLES: Record<string, { dot: string; text: string }> = {
  canonical: {
    dot: 'bg-chart-1',
    text: 'text-muted-foreground',
  },
  generated: {
    dot: 'bg-chart-3',
    text: 'text-muted-foreground',
  },
  runtime: {
    dot: 'bg-chart-2',
    text: 'text-muted-foreground',
  },
  derived: {
    dot: 'bg-chart-4',
    text: 'text-muted-foreground',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = await params;
  const wid = workflowId as WorkflowId;
  const publishable = listPublishableWorkflows().includes(wid);
  if (!publishable) {
    return { title: 'Workflow not found — Nutrix' };
  }
  try {
    const model = buildPublishingModel({ workflowId: wid, level: 'overview' });
    return {
      title: `${model.workflow.title} — Learning`,
      description: model.workflow.introduction,
    };
  } catch {
    return { title: `${workflowId} — Learning` };
  }
}

export default async function WorkflowPage({
  params,
  searchParams,
}: {
  params: Promise<{ workflowId: string }>;
  searchParams: Promise<{ level?: string }>;
}) {
  const { workflowId } = await params;
  const { level: levelParam } = await searchParams;
  const wid = workflowId as WorkflowId;
  const level = (levelParam ?? 'overview') as 'overview' | 'standard' | 'deep-dive';

  if (!listPublishableWorkflows().includes(wid)) {
    notFound();
  }

  let model;
  try {
    model = buildPublishingModel({ workflowId: wid, level });
  } catch {
    notFound();
  }

  if (!model.publishable && level !== 'overview') {
    // Allow overview even if not fully publishable
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-5 py-8 sm:px-8 lg:py-12">
      <WorkflowHeader model={model} level={level} />

      <div className="mt-12 grid gap-10 lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,780px)] xl:justify-between xl:gap-16">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <p className="editorial-label border-b border-border pb-3 text-muted-foreground">
              Contents
            </p>
            <SectionNavigation model={model} className="mt-3" />
          </div>
        </aside>

        <div className="min-w-0">
          <nav className="mb-10 lg:hidden" aria-label="Workflow sections">
            <SectionNavigation model={model} horizontal />
          </nav>

          <article className="workflow-body">
            <WorkflowIntroduction model={model} />
            <WorkflowDiagramSection model={model} />
            <WorkflowStepsSection model={model} />
            <WorkflowFormulasSection model={model} />
            <WorkflowDataSourcesSection model={model} />
            <WorkflowSummarySection model={model} />
            <WorkflowGlossarySection model={model} />
            <WorkflowReferencesSection model={model} />
          </article>

          {model.trace && <RuntimeTraceSection trace={model.trace} />}
          <WorkflowFooter model={model} />
        </div>
      </div>
    </div>
  );
}

function WorkflowHeader({ model, level }: { model: NonNullable<PublishingModel>; level: string }) {
  return (
    <header>
      {/* Breadcrumb row */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/learn">Learning hub</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{model.workflow.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/*
        LevelSwitcher placed immediately after the breadcrumb, before the title,
        so it is the first interactive element a visitor encounters on the page.
        Students can choose their depth before reading the introduction.
      */}
      <div className="mt-5">
        <LevelSwitcher level={level} />
      </div>

      <h1 className="hero-rise mt-6 max-w-4xl font-display text-[clamp(2.6rem,5vw,4.4rem)] leading-[0.98] font-semibold tracking-[-0.03em] text-balance">
        {model.workflow.title}
      </h1>
      <p className="hero-rise-delay reading-column mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">
        {model.workflow.introduction}
      </p>

      <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-y border-foreground/20 py-4">
        <div className="flex items-baseline gap-2">
          <dt className="editorial-label text-muted-foreground">Domain</dt>
          <dd className="text-sm font-medium">{model.workflow.domain}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="editorial-label text-muted-foreground">Level</dt>
          <dd className="text-sm font-medium">{LEVEL_LABELS[level] ?? level}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="editorial-label text-muted-foreground">Steps</dt>
          <dd className="font-mono text-xs">{model.workflow.steps.length}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="editorial-label text-muted-foreground">ID</dt>
          <dd className="font-mono text-xs">{model.workflow.workflowId}</dd>
        </div>
      </dl>

      {model.warnings.length > 0 && (
        <Alert variant="warning" className="mt-6">
          <TriangleAlert className="size-4" aria-hidden />
          <AlertTitle>Content notes</AlertTitle>
          <AlertDescription>
            <ul className="list-disc space-y-1 pl-4">
              {model.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </header>
  );
}

function getSections(model: NonNullable<PublishingModel>) {
  const sections = [
    { id: 'introduction', label: 'Introduction', present: true },
    {
      id: 'diagram',
      label: 'Workflow Diagram',
      present: Boolean(model.workflow.diagramReference),
    },
    { id: 'steps', label: 'Step-by-Step', present: true },
    {
      id: 'formulas',
      label: 'Formulas',
      present: model.workflow.steps.some((step) => step.formula !== undefined),
    },
    {
      id: 'data-sources',
      label: 'Data Sources',
      present: model.workflow.steps.some((step) => step.dataSource !== undefined),
    },
    { id: 'summary', label: 'Summary', present: true },
    {
      id: 'glossary',
      label: 'Glossary',
      present: model.workflow.glossary.length > 0,
    },
    {
      id: 'references',
      label: 'References',
      present: model.workflow.references.length > 0,
    },
    { id: 'runtime-trace', label: 'Runtime Trace', present: Boolean(model.trace) },
  ];

  return sections.filter((section) => section.present);
}

function SectionNavigation({
  model,
  className,
  horizontal = false,
}: {
  model: NonNullable<PublishingModel>;
  className?: string;
  horizontal?: boolean;
}) {
  const sections = getSections(model);

  if (horizontal) {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-y border-border py-3">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {section.label}
          </a>
        ))}
      </div>
    );
  }

  return (
    <ul className={`border-l border-border ${className ?? ''}`}>
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
          >
            {section.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function SectionHeading({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
      {children}
    </h2>
  );
}

function WorkflowIntroduction({ model }: { model: NonNullable<PublishingModel> }) {
  return (
    <section id="introduction" className="scroll-mt-28">
      <SectionHeading>Introduction</SectionHeading>
      <p className="mt-4 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">
        {model.workflow.introduction}
      </p>

      <div className="mt-9">
        <h3 className="font-display text-xl font-semibold tracking-[-0.01em]">
          Learning objectives
        </h3>
        <ul className="mt-3 border-t border-border">
          {model.workflow.learningObjectives.map((objective) => (
            <li
              key={objective}
              className="flex gap-3 border-b border-border py-3 text-[0.95rem] leading-relaxed"
            >
              <Check className="mt-1 size-3.5 shrink-0 text-accent" aria-hidden />
              <span>{objective}</span>
            </li>
          ))}
        </ul>
      </div>

      {model.workflow.prerequisites.length > 0 && (
        <div className="mt-8 border border-border bg-card p-5">
          <h3 className="editorial-label text-muted-foreground">Prerequisites</h3>
          <ul className="mt-3 space-y-2">
            {model.workflow.prerequisites.map((prerequisite) => (
              <li
                key={prerequisite}
                className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
              >
                <span className="mt-2 size-1.5 shrink-0 bg-accent" aria-hidden />
                {prerequisite}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function WorkflowDiagramSection({ model }: { model: NonNullable<PublishingModel> }) {
  if (!model.workflow.diagramReference) return null;
  return (
    <section id="diagram" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>Workflow Diagram</SectionHeading>
      <figure className="mt-6">
        {/*
          Scrollable container: on mobile the diagram can be wider than the
          viewport, so overflow-x-auto lets users pan horizontally without
          the image clipping. The cursor-grab cue tells desktop users the
          content is pannable.
        */}
        <div className="overflow-x-auto border border-border bg-card p-4 sm:p-6 [cursor:grab] active:[cursor:grabbing]">
          <img
            src={`/${model.workflow.diagramReference.replace(/^\//, '')}`}
            alt={`${model.workflow.title} workflow diagram`}
            className="mx-auto h-auto w-full max-w-[680px]"
            loading="lazy"
          />
        </div>
        <figcaption className="mt-3 flex gap-2 text-xs leading-relaxed text-muted-foreground">
          <span className="editorial-label mt-0.5 shrink-0 text-accent">Fig.</span>
          Diagram generated from canonical workflow definition (W3). Stable step IDs link to step
          explanations below.
        </figcaption>
      </figure>
    </section>
  );
}

function WorkflowStepsSection({ model }: { model: NonNullable<PublishingModel> }) {
  const total = model.workflow.steps.length;
  return (
    <section id="steps" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <div className="flex items-baseline justify-between gap-4">
        <SectionHeading>Step-by-Step Explanation</SectionHeading>
        <span className="editorial-label shrink-0 text-muted-foreground">
          {total} {total === 1 ? 'step' : 'steps'}
        </span>
      </div>
      <div className="mt-8">
        {model.workflow.steps.map((step) => (
          <StepCard key={step.stepId} step={step} total={total} />
        ))}
      </div>
    </section>
  );
}

function StepCard({ step, total }: { step: StepPresentation; total: number }) {
  const opStyle = OPERATION_STYLES[step.operationType] ?? {
    dot: 'bg-muted-foreground',
    text: 'text-muted-foreground',
  };

  return (
    <article
      id={`step-${step.stepId.toLowerCase()}`}
      className="scroll-mt-28 border-t border-border py-9 first:border-t-0 first:pt-1"
    >
      <div className="grid gap-4 sm:grid-cols-[4.25rem_1fr] sm:gap-5">
        <div className="flex flex-col items-start gap-1">
          <span
            className="font-display text-5xl leading-none font-normal text-accent/85 italic"
            aria-hidden
          >
            {String(step.stepNumber).padStart(2, '0')}
          </span>
          {/* Progress counter: 01 / 07 */}
          <span className="editorial-label text-muted-foreground/50">
            / {String(total).padStart(2, '0')}
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.015em] sm:text-[1.75rem]">
            <span className="sr-only">Step {step.stepNumber}: </span>
            {step.title}
          </h3>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase ${opStyle.text}`}
            >
              <span className={`size-1.5 ${opStyle.dot}`} aria-hidden />
              {step.operationType}
            </span>
            <span className="text-muted-foreground/40" aria-hidden>
              /
            </span>
            <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
              {step.stepId}
            </span>
          </div>

          <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-muted-foreground">
            {step.purpose}
          </p>

          {step.whyNecessary && (
            <div className="mt-5">
              <p className="editorial-label text-muted-foreground">Why this step is necessary</p>
              <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
                {step.whyNecessary}
              </p>
            </div>
          )}

          {step.logicalExplanation && (
            <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
              {step.logicalExplanation}
            </p>
          )}

          {step.inputs.length > 0 && (
            <div className="mt-7">
              <h4 className="editorial-label text-muted-foreground">Inputs</h4>
              <div className="mt-3 border-y border-border">
                {step.inputs.map((input) => (
                  <div
                    key={input.inputId}
                    className="grid gap-2 border-b border-border py-4 last:border-b-0 sm:grid-cols-[150px_1fr] sm:gap-5"
                  >
                    <div>
                      <span className="font-mono text-xs font-medium text-foreground">
                        {input.name}
                      </span>
                      <div className="mt-1.5">
                        <span
                          className={`font-mono text-[10px] tracking-[0.1em] uppercase ${
                            input.required ? 'text-accent' : 'text-muted-foreground'
                          }`}
                        >
                          {input.required ? 'Required' : 'Optional'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm leading-relaxed text-foreground">{input.meaning}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        Source: {input.source} · Type: {input.expectedType}
                        {input.unit ? ` · Unit: ${input.unit}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(step.validationRules.length > 0 || step.failureConditions.length > 0) && (
            <div className="mt-7 grid gap-7 sm:grid-cols-2">
              {step.validationRules.length > 0 && (
                <div>
                  <h4 className="editorial-label flex items-center gap-2 text-muted-foreground">
                    <Check
                      className="size-3.5 text-primary dark:text-[var(--chart-1)]"
                      aria-hidden
                    />
                    Validation rules
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {step.validationRules.map((rule) => (
                      <li
                        key={rule}
                        className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-2 size-1 shrink-0 bg-muted-foreground/70" aria-hidden />
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {step.failureConditions.length > 0 && (
                <div>
                  <h4 className="editorial-label flex items-center gap-2 text-muted-foreground">
                    <CircleAlert className="size-3.5 text-accent" aria-hidden />
                    Failure conditions
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {step.failureConditions.map((condition) => (
                      <li
                        key={condition}
                        className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-2 size-1 shrink-0 bg-accent/70" aria-hidden />
                        {condition}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {step.relationshipWithNextStep && (
            <div className="mt-7 flex gap-3 border-t border-border pt-4">
              <ArrowDown className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
              <div>
                <p className="editorial-label text-muted-foreground">Next step relationship</p>
                <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
                  {step.relationshipWithNextStep}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function WorkflowFormulasSection({ model }: { model: NonNullable<PublishingModel> }) {
  const stepsWithFormulas = model.workflow.steps.filter(
    (s): s is StepPresentation & { formula: FormulaPresentation } => s.formula !== undefined
  );
  if (stepsWithFormulas.length === 0) return null;

  return (
    <section id="formulas" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>Formulas &amp; Calculations</SectionHeading>
      <div className="mt-8 space-y-12">
        {stepsWithFormulas.map((step) => (
          <FormulaCard key={step.stepId} step={step} />
        ))}
      </div>
      <p className="mt-8 max-w-[68ch] text-xs leading-relaxed text-muted-foreground">
        All formulas are derived from canonical workflow definitions (W2). Examples in educational
        metadata are synthetic unless backed by actual runtime trace data (W5).
      </p>
    </section>
  );
}

function FormulaCard({ step }: { step: StepPresentation & { formula: FormulaPresentation } }) {
  const formula = step.formula!;
  return (
    <article className="border-t border-border pt-8 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="editorial-label text-accent">{formula.formulaId}</span>
        <Badge variant="outline">
          {formula.isSynthetic ? 'Synthetic example' : 'Recorded values'}
        </Badge>
      </div>

      <h3 className="mt-3 font-display text-2xl leading-tight font-semibold tracking-[-0.015em] sm:text-3xl">
        {formula.name}
      </h3>
      <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
        {formula.purpose}
      </p>

      <div className="mt-7">
        <p className="editorial-label text-muted-foreground">General formula</p>
        <div className="mt-2 overflow-x-auto border-y border-foreground/20 bg-card px-4 py-4 font-mono text-[0.9rem] leading-relaxed text-foreground sm:px-5">
          {formula.expression}
        </div>
      </div>

      <div className="mt-7">
        <p className="editorial-label text-muted-foreground">Symbols</p>
        <dl className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {formula.symbols.map((sym) => (
            <div key={sym.name} className="border-b border-border/70 pb-3">
              <dt className="font-mono text-sm font-medium text-foreground">{sym.name}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                {sym.meaning}
                {sym.unit ? ` (${sym.unit})` : ''}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {formula.inputValues.length > 0 && (
        <div className="mt-7">
          <p className="editorial-label text-muted-foreground">Input values</p>
          {/* font-mono + tabular-nums on the value column keeps numbers column-aligned */}
          <dl className="mt-2 border-t border-border">
            {formula.inputValues.map((input) => (
              <div
                key={input.symbol}
                className="grid gap-1 border-b border-border py-3 sm:grid-cols-[120px_minmax(170px,0.9fr)_1fr] sm:gap-4"
              >
                <dt className="font-mono text-xs font-medium tabular-nums">{input.symbol}</dt>
                <dd className="font-mono text-sm font-medium tabular-nums">{input.value}</dd>
                <dd className="text-xs leading-relaxed text-muted-foreground">{input.source}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-7">
        <p className="editorial-label text-muted-foreground">Substitution</p>
        <div className="mt-2 overflow-x-auto rounded-[2px] border border-border bg-background px-4 py-3 font-mono text-sm leading-relaxed">
          {formula.substitution}
        </div>
      </div>

      {formula.intermediateResults.length > 0 && (
        <div className="mt-7">
          <p className="editorial-label text-muted-foreground">Intermediate results</p>
          <div className="mt-2 border-y border-border">
            {formula.intermediateResults.map((result) => (
              <div
                key={result.step}
                className="grid gap-2 border-b border-border py-3 last:border-b-0 sm:grid-cols-[1fr_auto] sm:items-baseline"
              >
                <div>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                    {result.step}
                  </span>
                  <p className="mt-1 font-mono text-sm tabular-nums">
                    {result.expression} = {result.result}
                  </p>
                </div>
                {result.unit && (
                  <span className="font-mono text-xs tabular-nums text-muted-foreground sm:text-right">
                    {result.unit}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-7">
        <p className="editorial-label text-muted-foreground">Final result</p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border border-primary/25 bg-primary px-4 py-4 text-primary-foreground">
          <span className="font-mono text-base font-medium">{formula.finalResult}</span>
          {formula.finalUnit && (
            <span className="font-mono text-sm text-primary-foreground/80">
              {formula.finalUnit}
            </span>
          )}
        </div>
      </div>

      {(formula.precision || (formula.ranges && formula.ranges.length > 0)) && (
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-5">
          {formula.precision && (
            <>
              <dt className="editorial-label text-muted-foreground">Precision</dt>
              <dd className="text-muted-foreground">{formula.precision}</dd>
            </>
          )}
          {formula.ranges && formula.ranges.length > 0 && (
            <>
              <dt className="editorial-label text-muted-foreground">Ranges</dt>
              <dd className="text-muted-foreground">{formula.ranges.join('; ')}</dd>
            </>
          )}
        </dl>
      )}

      <div className="mt-6">
        <p className="editorial-label text-muted-foreground">Interpretation</p>
        <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
          {formula.interpretation}
        </p>
      </div>
    </article>
  );
}

function WorkflowDataSourcesSection({ model }: { model: NonNullable<PublishingModel> }) {
  const stepsWithSources = model.workflow.steps.filter(
    (s): s is StepPresentation & { dataSource: NonNullable<StepPresentation['dataSource']> } =>
      s.dataSource !== undefined
  );
  if (stepsWithSources.length === 0) return null;

  return (
    <section id="data-sources" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>Data Sources &amp; Provenance</SectionHeading>
      <div className="mt-8 space-y-8">
        {stepsWithSources.map((step) => (
          <DataSourceCard key={step.stepId} step={step} />
        ))}
      </div>
    </section>
  );
}

function DataSourceCard({
  step,
}: {
  step: StepPresentation & { dataSource: NonNullable<StepPresentation['dataSource']> };
}) {
  const source = step.dataSource!;
  const categoryStyle = CATEGORY_STYLES[source.category] ?? {
    dot: 'bg-muted-foreground',
    text: 'text-muted-foreground',
  };

  return (
    <article className="border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
          Step {step.stepNumber}: {step.title}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase ${categoryStyle.text}`}
        >
          <span className={`size-1.5 ${categoryStyle.dot}`} aria-hidden />
          {source.category}
        </span>
      </div>

      <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.01em] sm:text-2xl">
        {source.sourceName}
      </h3>
      <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
        {source.description}
      </p>

      <dl className="mt-4 grid gap-x-8 gap-y-3 border-t border-border pt-3 text-xs sm:grid-cols-2">
        {source.sourcePath && (
          <div>
            <dt className="editorial-label text-muted-foreground">Source path</dt>
            <dd className="mt-1 font-mono break-all text-foreground">{source.sourcePath}</dd>
          </div>
        )}
        {source.lookupKey && (
          <div>
            <dt className="editorial-label text-muted-foreground">Lookup key</dt>
            <dd className="mt-1 font-mono break-all text-foreground">{source.lookupKey}</dd>
          </div>
        )}
        {source.fields.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="editorial-label text-muted-foreground">Fields</dt>
            <dd className="mt-1 font-mono leading-relaxed break-words text-muted-foreground">
              {source.fields.join(', ')}
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}

function WorkflowSummarySection({ model }: { model: NonNullable<PublishingModel> }) {
  return (
    <section id="summary" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>Summary</SectionHeading>
      <p className="mt-4 max-w-[62ch] font-display text-xl leading-relaxed sm:text-2xl">
        {model.workflow.summary}
      </p>
      {model.workflow.relatedWorkflows.length > 0 && (
        <div className="mt-7">
          <p className="editorial-label text-muted-foreground">Related workflows</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {model.workflow.relatedWorkflows.map((rel) => (
              <Button key={rel} asChild variant="outline" size="sm">
                <Link href={`/learn/${rel}`}>{rel}</Link>
              </Button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function WorkflowGlossarySection({ model }: { model: NonNullable<PublishingModel> }) {
  if (model.workflow.glossary.length === 0) return null;
  return (
    <section id="glossary" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>Glossary</SectionHeading>
      <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
        {model.workflow.glossary.map((entry) => (
          <div key={entry.term} className="border-t border-border py-4">
            <dt className="font-display text-lg font-semibold tracking-[-0.01em]">{entry.term}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {entry.definition}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function WorkflowReferencesSection({ model }: { model: NonNullable<PublishingModel> }) {
  if (model.workflow.references.length === 0) return null;
  return (
    <section id="references" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>References</SectionHeading>
      <ol className="mt-4 max-w-[68ch] list-decimal space-y-2 border-t border-border pt-4 pl-5 text-sm leading-relaxed text-muted-foreground marker:font-mono marker:text-accent">
        {model.workflow.references.map((ref) => (
          <li key={ref} className="pl-1">
            {ref}
          </li>
        ))}
      </ol>
    </section>
  );
}

function RuntimeTraceSection({ trace }: { trace: NonNullable<PublishingModel['trace']> }) {
  return (
    <section id="runtime-trace" className="mt-12 scroll-mt-28 border-t border-border pt-10">
      <SectionHeading>Actual Execution Trace</SectionHeading>
      <div className="mt-6 border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-semibold">
            Execution <span className="font-mono text-base">{trace.executionId.slice(0, 8)}</span>
          </h3>
          <Badge variant={trace.status === 'complete' ? 'secondary' : 'outline'}>
            {trace.status}
          </Badge>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            Trace ID: <span className="font-mono">{trace.traceId.slice(0, 8)}…</span>
          </span>
          {trace.truncated ? (
            <span className="inline-flex items-center gap-1.5 text-accent">
              <TriangleAlert className="size-3.5" aria-hidden />
              Truncated
            </span>
          ) : (
            <span>Complete</span>
          )}
        </p>

        <div className="mt-5">
          {trace.steps.map((ts) => (
            <div key={ts.stepId} className="border-b border-border py-4 last:border-b-0">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-muted-foreground">{ts.stepId}</span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
                  {ts.status}
                </span>
              </div>
              {ts.errors.length > 0 && (
                <div className="mt-3">
                  <p className="editorial-label text-accent">Errors</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-accent">
                    {ts.errors.map((e) => (
                      <li key={e.code}>{e.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkflowFooter({ model }: { model: NonNullable<PublishingModel> }) {
  return (
    <footer className="mt-16 border-t border-foreground/20 pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
          Generated from canonical workflow definition (
          <span className="font-mono">{model.workflow.workflowId}</span>) using the W6 publishing
          system. Web and PDF outputs share the same educational content source.
        </p>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link href="/learn">
            <ArrowLeft className="size-4" aria-hidden />
            Learning hub
          </Link>
        </Button>
      </div>
    </footer>
  );
}
