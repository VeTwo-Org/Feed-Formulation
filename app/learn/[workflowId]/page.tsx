//==========================================================================================//
//  Workflow Learning Page                                                                  //
//  Renders a complete educational page for a workflow at a given explanation level.        //
//  Consumes the shared publishing model (W5) — single source of truth for Web and PDF.     //
//==========================================================================================//

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import type { WorkflowId } from '../../../packages/core/calc/workflow/schema';
import type {
  FormulaPresentation,
  PublishingModel,
  StepPresentation,
} from '../../../packages/core/scripts/publishing-model';
import {
  buildPublishingModel,
  listPublishableWorkflows,
} from '../../../packages/core/scripts/publishing-model';

const LEVEL_LABELS: Record<string, string> = {
  overview: 'Overview',
  standard: 'Standard',
  'deep-dive': 'Deep Dive',
};

export async function generateMetadata({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = await params;
  const wid = workflowId as WorkflowId;
  const publishable = listPublishableWorkflows().includes(wid);
  if (!publishable) {
    return { title: 'Workflow not found — Feed Formulation' };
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
    <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8 lg:py-12 lg:max-w-5xl">
      <WorkflowHeader model={model} level={level} />
      <nav className="mt-8 mb-12 hidden sm:block" aria-label="Workflow sections">
        <SectionNavigation model={model} />
      </nav>
      <article className="prose prose-lg dark:prose-invert sm:prose-xl max-w-none overflow-x-auto">
        <WorkflowIntroduction model={model} />
        <WorkflowDiagramSection model={model} />
        <WorkflowStepsSection model={model} level={level} />
        <WorkflowFormulasSection model={model} level={level} />
        <WorkflowDataSourcesSection model={model} level={level} />
        <WorkflowSummarySection model={model} />
        <WorkflowGlossarySection model={model} />
        <WorkflowReferencesSection model={model} />
      </article>
      {model.trace && <RuntimeTraceSection trace={model.trace} />}
      <WorkflowFooter model={model} />
    </div>
  );
}

function WorkflowHeader({ model, level }: { model: NonNullable<PublishingModel>; level: string }) {
  return (
    <header className="mb-12">
      <Link
        href="/learn"
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All workflows
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
          {model.workflow.domain}
        </span>
        <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
          {LEVEL_LABELS[level]}
        </span>
      </div>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {model.workflow.title}
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        {model.workflow.introduction}
      </p>

      <LevelSwitcher workflowId={model.workflow.workflowId} currentLevel={level} />

      {model.warnings.length > 0 && (
        <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
          <h4 className="text-sm font-semibold">Content notes</h4>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-800 dark:text-amber-300">
            {model.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

function LevelSwitcher({ workflowId, currentLevel }: { workflowId: string; currentLevel: string }) {
  const levels = [
    { id: 'overview', label: 'Overview' },
    { id: 'standard', label: 'Standard' },
    { id: 'deep-dive', label: 'Deep Dive' },
  ] as const;

  return (
    <div
      className="mt-6 flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Explanation level"
    >
      {levels.map(({ id, label }) => {
        const active = id === currentLevel;
        return (
          <Link
            key={id}
            href={`/learn/${workflowId}?level=${id}`}
            aria-current={active ? 'page' : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              active
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}

function SectionNavigation({ model }: { model: NonNullable<PublishingModel> }) {
  const sections = [
    { id: 'introduction', label: 'Introduction' },
    { id: 'diagram', label: 'Workflow Diagram' },
    { id: 'steps', label: 'Step-by-Step' },
    { id: 'formulas', label: 'Formulas' },
    { id: 'data-sources', label: 'Data Sources' },
    { id: 'summary', label: 'Summary' },
    { id: 'glossary', label: 'Glossary' },
    { id: 'references', label: 'References' },
  ];
  return (
    <div className="flex flex-wrap gap-1 text-xs">
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className="px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          {s.label}
        </a>
      ))}
    </div>
  );
}

function WorkflowIntroduction({ model }: { model: NonNullable<PublishingModel> }) {
  return (
    <section id="introduction" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-4">Introduction</h2>
      <p className="text-muted-foreground leading-relaxed">{model.workflow.introduction}</p>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-3">Learning objectives</h3>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground">
          {model.workflow.learningObjectives.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </div>

      {model.workflow.prerequisites.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-3">Prerequisites</h3>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            {model.workflow.prerequisites.map((p) => (
              <li key={p}>{p}</li>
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
    <section id="diagram" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-4">Workflow Diagram</h2>
      <div className="rounded-xl border border-border bg-muted/50 p-4 sm:p-6 overflow-x-auto">
        <img
          src={`/diagrams/${model.workflow.diagramReference.replace(/^docs\/diagrams\//, '')}`}
          alt={`${model.workflow.title} workflow diagram`}
          className="w-auto max-w-full h-auto"
          loading="lazy"
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground text-center">
        Diagram generated from canonical workflow definition (W3). Stable step IDs link to step
        explanations below.
      </p>
    </section>
  );
}

function WorkflowStepsSection({
  model,
  level,
}: {
  model: NonNullable<PublishingModel>;
  level: string;
}) {
  return (
    <section id="steps" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-8">Step-by-Step Explanation</h2>
      <div className="space-y-8">
        {model.workflow.steps.map((step) => (
          <StepCard key={step.stepId} step={step} level={level} />
        ))}
      </div>
    </section>
  );
}

function StepCard({ step, level }: { step: StepPresentation; level: string }) {
  const operationColors: Record<string, string> = {
    validation: 'border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40',
    lookup: 'border-emerald-300 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40',
    calculation: 'border-orange-300 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/40',
    orchestration: 'border-blue-300 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/40',
    transformation: 'border-purple-300 bg-purple-50 dark:border-purple-900 dark:bg-purple-950/40',
    error: 'border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40',
  };
  const opColor =
    operationColors[step.operationType] || 'border-border bg-muted/50 dark:bg-muted/20';

  return (
    <div
      id={`step-${step.stepId.toLowerCase()}`}
      className={`rounded-xl border p-6 sm:p-8 ${opColor}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {step.stepId}
          </span>
          <span className="text-xs font-medium text-muted-foreground">Step {step.stepNumber}</span>
        </div>
        <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground dark:bg-background/20">
          {step.operationType}
        </span>
      </div>
      <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
      <p className="text-muted-foreground leading-relaxed mb-4">{step.purpose}</p>

      {step.whyNecessary && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-muted-foreground mb-1">
            Why this step is necessary
          </p>
          <p className="text-sm text-muted-foreground">{step.whyNecessary}</p>
        </div>
      )}

      {step.logicalExplanation && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">{step.logicalExplanation}</p>
        </div>
      )}

      {step.inputs.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-muted-foreground mb-3">Inputs</h4>
          <div className="space-y-2">
            {step.inputs.map((input) => (
              <div key={input.inputId} className="flex gap-4 min-w-0">
                <span className="w-20 text-xs font-medium text-muted-foreground shrink-0">
                  {input.name}
                </span>
                <div className="flex-1">
                  <p className="text-sm text-foreground">{input.meaning}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Source: {input.source} •{input.required ? 'Required' : 'Optional'} •
                    {input.expectedType}
                    {input.unit ? ` • Unit: ${input.unit}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step.validationRules.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-muted-foreground mb-3">Validation rules</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            {step.validationRules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      )}

      {step.failureConditions.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-muted-foreground mb-3">Failure conditions</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            {step.failureConditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {step.relationshipWithNextStep && (
        <div className="mt-6 border-t border-border/50 pt-4 dark:border-border">
          <p className="text-xs font-semibold text-muted-foreground mb-1">Next step relationship</p>
          <p className="text-sm text-muted-foreground">{step.relationshipWithNextStep}</p>
        </div>
      )}
    </div>
  );
}

function WorkflowFormulasSection({
  model,
  level,
}: {
  model: NonNullable<PublishingModel>;
  level: string;
}) {
  const stepsWithFormulas = model.workflow.steps.filter(
    (s): s is StepPresentation & { formula: FormulaPresentation } => s.formula !== undefined
  );
  if (stepsWithFormulas.length === 0) return null;

  return (
    <section id="formulas" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-8">Formulas &amp; Calculations</h2>
      <div className="space-y-8">
        {stepsWithFormulas.map((step) => (
          <FormulaCard key={step.stepId} step={step} />
        ))}
      </div>
      <p className="mt-8 text-xs text-muted-foreground text-center">
        All formulas are derived from canonical workflow definitions (W2). Examples in educational
        metadata are synthetic unless backed by actual runtime trace data (W5).
      </p>
    </section>
  );
}

function FormulaCard({ step }: { step: StepPresentation & { formula: FormulaPresentation } }) {
  const formula = step.formula!;
  return (
    <div className="rounded-xl border border-border bg-muted/50 p-6 sm:p-8">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          {formula.formulaId}
        </span>
        <span className="rounded-full border border-blue-300 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-900 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
          Synthetic example
        </span>
      </div>
      <h3 className="text-lg font-semibold mb-2">{formula.name}</h3>
      <p className="text-muted-foreground mb-4">{formula.purpose}</p>

      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-1">General formula</p>
        <div className="font-mono text-sm bg-background p-3 rounded border border-border overflow-x-auto">
          {formula.expression}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-1">Symbols</p>
        <dl className="grid gap-2 sm:grid-cols-2 text-sm">
          {formula.symbols.map((sym) => (
            <div key={sym.name}>
              <dt className="font-semibold text-foreground">{sym.name}</dt>
              <dd className="text-muted-foreground">
                {sym.meaning}
                {sym.unit ? ` (${sym.unit})` : ''}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-1">Substitution</p>
        <div className="font-mono text-sm bg-background p-3 rounded border border-border overflow-x-auto">
          {formula.substitution}
        </div>
      </div>

      {formula.intermediateResults.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-muted-foreground mb-1">Intermediate results</p>
          <ul className="space-y-1 text-sm">
            {formula.intermediateResults.map((ir) => (
              <li key={ir.step} className="flex justify-between">
                <span className="text-muted-foreground">{ir.step}</span>
                <span className="font-mono">
                  {ir.expression} = {ir.result}
                </span>
                {ir.unit && <span className="text-muted-foreground">{ir.unit}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-1">Final result</p>
        <div className="font-mono text-sm font-semibold bg-background p-3 rounded border border-border overflow-x-auto">
          {formula.finalResult}
          {formula.finalUnit && (
            <span className="text-muted-foreground ml-1">{formula.finalUnit}</span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-muted-foreground mb-1">Interpretation</p>
        <p className="text-sm text-muted-foreground">{formula.interpretation}</p>
      </div>
    </div>
  );
}

function WorkflowDataSourcesSection({
  model,
  level,
}: {
  model: NonNullable<PublishingModel>;
  level: string;
}) {
  const stepsWithSources = model.workflow.steps.filter(
    (s): s is StepPresentation & { dataSource: NonNullable<StepPresentation['dataSource']> } =>
      s.dataSource !== undefined
  );
  if (stepsWithSources.length === 0) return null;

  return (
    <section id="data-sources" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-8">Data Sources &amp; Provenance</h2>
      <div className="space-y-6">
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
  const categoryColors: Record<string, string> = {
    canonical: 'border-blue-300 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/40',
    generated: 'border-emerald-300 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40',
    runtime: 'border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40',
    derived: 'border-purple-300 bg-purple-50 dark:border-purple-900 dark:bg-purple-950/40',
  };
  return (
    <div className={`rounded-xl border p-6 sm:p-8 ${categoryColors[source.category]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          Step {step.stepNumber}: {step.title}
        </span>
        <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground capitalize dark:bg-background/20">
          {source.category}
        </span>
      </div>
      <h4 className="text-sm font-semibold mb-2">{source.sourceName}</h4>
      <p className="text-sm text-muted-foreground mb-3">{source.description}</p>
      {source.lookupKey && (
        <p className="text-xs text-muted-foreground mb-1">
          Lookup key: <span className="font-mono">{source.lookupKey}</span>
        </p>
      )}
      {source.fields.length > 0 && (
        <p className="text-xs text-muted-foreground">Fields: {source.fields.join(', ')}</p>
      )}
    </div>
  );
}

function WorkflowSummarySection({ model }: { model: NonNullable<PublishingModel> }) {
  return (
    <section id="summary" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-4">Summary</h2>
      <p className="text-muted-foreground leading-relaxed">{model.workflow.summary}</p>
      {model.workflow.relatedWorkflows.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold text-muted-foreground mb-2">Related workflows</p>
          <div className="flex flex-wrap gap-2">
            {model.workflow.relatedWorkflows.map((rel) => (
              <a
                key={rel}
                href={`/learn/${rel}`}
                className="px-3 py-1 rounded-md border border-border text-sm text-muted-foreground hover:bg-muted transition-colors"
              >
                {rel}
              </a>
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
    <section id="glossary" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-6">Glossary</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        {model.workflow.glossary.map((entry) => (
          <div key={entry.term}>
            <dt className="font-semibold text-foreground">{entry.term}</dt>
            <dd className="text-sm text-muted-foreground">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function WorkflowReferencesSection({ model }: { model: NonNullable<PublishingModel> }) {
  if (model.workflow.references.length === 0) return null;
  return (
    <section id="references" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-6">References</h2>
      <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
        {model.workflow.references.map((ref) => (
          <li key={ref}>{ref}</li>
        ))}
      </ul>
    </section>
  );
}

function RuntimeTraceSection({ trace }: { trace: NonNullable<PublishingModel['trace']> }) {
  return (
    <section id="runtime-trace" className="mb-16">
      <h2 className="text-2xl font-semibold tracking-tight mb-8">Actual Execution Trace</h2>
      <div className="rounded-xl border border-border bg-muted/50 p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Execution {trace.executionId.slice(0, 8)}</h3>
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground dark:bg-background/20">
            {trace.status}
          </span>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Trace ID: <span className="font-mono">{trace.traceId.slice(0, 8)}...</span>{' '}
          {trace.truncated ? 'Truncated' : 'Complete'}
        </p>
        <div className="space-y-4">
          {trace.steps.map((ts) => (
            <div key={ts.stepId} className="border-b border-border/50 pb-4 last:border-0">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs text-muted-foreground">{ts.stepId}</span>
                <span className="text-xs font-medium text-muted-foreground capitalize">
                  {ts.status}
                </span>
              </div>
              {ts.errors.length > 0 && (
                <div className="mb-3">
                  <p className="mb-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    Errors
                  </p>
                  <ul className="list-inside list-disc space-y-1 text-xs text-rose-700 dark:text-rose-300">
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
    <footer className="mt-16 pt-8 border-t border-border">
      <p className="text-xs text-muted-foreground">
        Generated from canonical workflow definition ({model.workflow.workflowId}) using the W6
        publishing system. Web and PDF outputs share the same educational content source.
      </p>
    </footer>
  );
}
