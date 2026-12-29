import { Badge } from '@/components/ui/badge';
import {
  categorizeFailureDiagnostics,
  getFailureHeader,
  missingAnalysisNutrient,
  type FormulationDiagnosticItem as DiagnosticItem,
} from '@/lib/formulation-web';
import type {
  FormulationPipelineResult,
  OutputBasis,
  PresentationConstraint,
  VerificationCheckStatus,
} from '@vetwo/feed-core/formulation';

function humanizeStatus(status: VerificationCheckStatus): string {
  switch (status) {
    case 'verified':
      return 'Verified';
    case 'failed':
      return 'Failed';
    case 'inconclusive':
      return 'Inconclusive';
    case 'notApplicable':
      return 'Not applicable';
  }
}

function formatBasis(basis: OutputBasis): string {
  return basis === 'kgAsFedPerDay' ? 'as-fed' : 'dry matter (DM)';
}

function formatMissingField(field: string): string {
  switch (field) {
    case 'asFedQuantity':
      return 'As-fed quantity';
    case 'dmQuantity':
      return 'Dry matter (DM) quantity';
    case 'cost':
      return 'Cost';
    default:
      return field;
  }
}

function DiagnosticList({ items, title }: { items: readonly DiagnosticItem[]; title: string }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4">
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
        {items.map((item, index) => (
          <li key={`${title}-${item.code}-${item.feedId ?? ''}-${index}`}>
            <span className="font-mono text-xs">{item.code}</span>
            {item.feedId && <span className="ml-1 font-mono text-xs">({item.feedId})</span>}
            {' — '}
            {item.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FailureCallouts({ diagnostics }: { diagnostics: readonly DiagnosticItem[] }) {
  const { missingAnalysis: missingDiagnostics, basisMismatch: basisDiagnostics } =
    categorizeFailureDiagnostics(diagnostics);
  const missingAnalysis = missingDiagnostics.length > 0;
  const basisIssue = basisDiagnostics.length > 0;
  if (!missingAnalysis && !basisIssue) return null;

  return (
    <div className="space-y-2">
      {missingAnalysis && (
        <div className="rounded-sm border border-border bg-background/40 p-3 text-sm">
          <p className="font-medium">Missing feed analysis</p>
          <p className="mt-1 text-muted-foreground">
            At least one selected feed is missing a required CP, DE, or DM analysis. The engine does
            not replace missing analysis with zero; review the flagged feed and nutrient.
          </p>
          <ul className="mt-2 space-y-1 text-xs">
            {missingDiagnostics.map((diagnostic, index) => (
              <li key={`missing-${diagnostic.code}-${diagnostic.feedId ?? ''}-${index}`}>
                <span className="font-mono">{diagnostic.feedId ?? 'selected feed'}</span>
                {' — '}
                <span className="font-medium">{missingAnalysisNutrient(diagnostic.code)}</span>
                {': '}
                <span className="text-muted-foreground">{diagnostic.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {basisIssue && (
        <div className="rounded-sm border border-border bg-background/40 p-3 text-sm">
          <p className="font-medium">Unit or basis mismatch</p>
          <p className="mt-1 text-muted-foreground">
            The engine could not reconcile the selected feed units or dry-matter/as-fed basis.
            Formulation is as-fed only; no implicit DM conversion or default is applied.
          </p>
          <ul className="mt-2 space-y-1 text-xs">
            {basisDiagnostics.map((diagnostic, index) => (
              <li key={`basis-${diagnostic.code}-${diagnostic.feedId ?? ''}-${index}`}>
                <span className="font-mono">{diagnostic.code}</span>
                {diagnostic.feedId && <span className="ml-1 font-mono">({diagnostic.feedId})</span>}
                {' — '}
                <span className="text-muted-foreground">{diagnostic.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function FailurePanel({
  result,
  stale,
}: {
  result: Extract<FormulationPipelineResult, { ok: false }>;
  stale?: boolean;
}) {
  const presentation = result.presentation?.kind === 'failure' ? result.presentation : null;
  const header = getFailureHeader(result, presentation);
  const diagnostics: DiagnosticItem[] = [
    ...result.diagnostics.map((entry) => ({
      code: entry.code,
      message: entry.message,
      feedId: entry.feedId,
      constraintId: entry.constraintId,
    })),
    ...(presentation
      ? presentation.diagnostics.map((entry) => ({
          code: entry.code,
          message: entry.message,
          feedId: entry.feedId,
          constraintId: entry.constraintId,
        }))
      : []),
  ];
  const uniqueDiagnostics = diagnostics.filter(
    (item, index, all) =>
      all.findIndex(
        (candidate) =>
          candidate.code === item.code &&
          candidate.feedId === item.feedId &&
          candidate.constraintId === item.constraintId &&
          candidate.message === item.message
      ) === index
  );
  const warnings: DiagnosticItem[] = [
    ...(result.warnings ?? []),
    ...(presentation?.warnings ?? []),
  ].map((entry) => ({
    code: entry.code,
    message: entry.message,
    feedId: entry.feedId,
    constraintId: entry.constraintId,
  }));

  return (
    <section
      className="paper-panel min-w-0 space-y-4 p-5 sm:p-6"
      aria-labelledby="formulation-result-heading"
      role="alert"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="editorial-label text-muted-foreground">Result</p>
          <h2 id="formulation-result-heading" className="mt-1 font-display text-2xl font-semibold">
            {header.title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{header.description}</p>
        </div>
        {stale && <Badge variant="outline">Needs recalculation</Badge>}
      </div>

      <div className="rounded-sm border border-destructive/40 bg-destructive/10 p-4 text-sm">
        <p className="font-medium">{presentation?.summary ?? result.message}</p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {result.stage} · {result.code}
          {presentation ? ` · ${presentation.reason} · solver: ${presentation.solverOutcome}` : ''}
        </p>
      </div>

      <FailureCallouts diagnostics={[...uniqueDiagnostics, ...warnings]} />

      {presentation && (
        <div className="rounded-sm border border-border bg-background/40 p-4 text-sm">
          <p>
            <span className="font-medium">Engine reason:</span> {presentation.reason}
          </p>
          <p className="mt-1 text-muted-foreground">
            Solver outcome: {presentation.solverOutcome}
            {presentation.verification
              ? ` · verification: ${humanizeStatus(presentation.verification.status)}`
              : ' · no verified reconstruction'}
          </p>
          {presentation.relatedConstraintIds.length > 0 && (
            <p className="mt-1 text-muted-foreground">
              Related constraints: {presentation.relatedConstraintIds.join(', ')}
            </p>
          )}
        </div>
      )}

      <DiagnosticList title="Input issues" items={uniqueDiagnostics} />
      <DiagnosticList title="Warnings" items={warnings} />
      <p className="text-xs text-muted-foreground">
        No ingredient or nutrient table is shown for failed or unverified results.
      </p>
    </section>
  );
}

function ConstraintRow({ constraint }: { constraint: PresentationConstraint }) {
  return (
    <tr className="border-b border-border/60 last:border-0">
      <th scope="row" className="py-2 pr-3 text-left align-top font-medium">
        {constraint.label}
        <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
          {constraint.id}
        </span>
      </th>
      <td className="py-2 pr-3 align-top font-mono text-xs">{constraint.displays.bounds}</td>
      <td className="py-2 pr-3 text-right align-top tabular-nums">
        {constraint.displays.actual}{' '}
        <span className="text-xs text-muted-foreground">{constraint.expressionUnit}</span>
      </td>
      <td className="py-2 align-top">{humanizeStatus(constraint.status)}</td>
    </tr>
  );
}

export function FormulationResultPanel({
  result,
  stale = false,
}: {
  result: FormulationPipelineResult;
  stale?: boolean;
}) {
  if (!result.ok) {
    return <FailurePanel result={result} stale={stale} />;
  }

  if (result.presentation.kind === 'failure') {
    return (
      <FailurePanel
        result={{
          ok: false,
          stage: 'reconstruction',
          code: result.presentation.reason,
          message: result.presentation.summary,
          diagnostics: result.presentation.diagnostics,
          warnings: result.presentation.warnings,
          presentation: result.presentation,
        }}
        stale={stale}
      />
    );
  }

  const formulation = result.presentation;
  const checkEntries = Object.entries(formulation.verification.checks).map(([key, value]) => ({
    key,
    label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase()),
    status: value,
  }));
  const objectiveLabel =
    formulation.objective.type === 'feasibility-only' ? 'Feasibility-only' : 'Least-cost';
  const resultBadge =
    formulation.verification.status === 'verified'
      ? formulation.objective.type === 'feasibility-only'
        ? 'Verified feasible'
        : 'Verified optimal'
      : `Verification: ${humanizeStatus(formulation.verification.status)}`;
  const totalBasis = formatBasis(formulation.totals.quantityBasis);

  return (
    <section
      className="paper-panel min-w-0 space-y-5 p-5 sm:p-6"
      aria-labelledby="formulation-result-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="editorial-label text-muted-foreground">Result</p>
          <h2 id="formulation-result-heading" className="mt-1 font-display text-2xl font-semibold">
            Formulation result
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {formulation.objective.summary}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {stale && <Badge variant="outline">Needs recalculation</Badge>}
          <Badge variant="outline">{resultBadge}</Badge>
        </div>
      </div>

      {stale && (
        <div className="rounded-sm border border-border bg-background/40 p-3 text-sm" role="status">
          Inputs changed since this result was calculated. Run Formulate again to refresh the table.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-sm border border-border bg-background/40 p-3">
          <p className="text-xs tracking-wide uppercase text-muted-foreground">Total intake</p>
          <p className="mt-1 text-sm font-medium tabular-nums">
            {formulation.totals.quantityDisplay} {formulation.totals.quantityUnit}
          </p>
          <p className="text-xs text-muted-foreground">Basis: {totalBasis}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            DM:{' '}
            {formulation.totals.dmQuantity.kind === 'present'
              ? `${formulation.totals.dmQuantityDisplay} kg/day`
              : 'not available in this result'}
          </p>
        </div>
        <div className="rounded-sm border border-border bg-background/40 p-3">
          <p className="text-xs tracking-wide uppercase text-muted-foreground">Crude protein</p>
          <p className="mt-1 text-sm font-medium tabular-nums">
            {formulation.totals.cpDisplay} g/day
          </p>
          <p className="text-xs text-muted-foreground">Daily total from model coefficients</p>
        </div>
        <div className="rounded-sm border border-border bg-background/40 p-3">
          <p className="text-xs tracking-wide uppercase text-muted-foreground">Digestible energy</p>
          <p className="mt-1 text-sm font-medium tabular-nums">
            {formulation.totals.deDisplay} Mcal/day
          </p>
          <p className="text-xs text-muted-foreground">Daily total from model coefficients</p>
        </div>
        <div className="rounded-sm border border-border bg-background/40 p-3">
          <p className="text-xs tracking-wide uppercase text-muted-foreground">Daily feed intake</p>
          <p className="mt-1 text-sm font-medium tabular-nums">
            {formulation.totals.dfi.lowerDisplay}–{formulation.totals.dfi.upperDisplay} kg/day
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            Actual {formulation.totals.dfi.actualDisplay} kg/day ·{' '}
            {humanizeStatus(formulation.totals.dfi.verification)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 rounded-sm border border-border p-4">
          <h3 className="text-sm font-semibold">Objective</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {objectiveLabel} · {formulation.objective.direction} · {formulation.objective.unit}
          </p>
          {formulation.objective.approvalSource && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Approval: {formulation.objective.approvalSource}
            </p>
          )}
          <p className="mt-2 text-sm tabular-nums">
            Cost:{' '}
            {formulation.totals.cost.kind === 'present'
              ? (formulation.totals.costDisplay ?? `${formulation.totals.cost.value}`)
              : formulation.objective.policy === 'feasibility'
                ? 'not applicable — feasibility-only; no cost or price contract is used'
                : 'not available'}
          </p>
          {formulation.totals.missingFields.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              Missing / not applicable:{' '}
              {formulation.totals.missingFields.map(formatMissingField).join(', ')}
            </p>
          )}
        </div>
        <div className="min-w-0 rounded-sm border border-border p-4">
          <h3 className="text-sm font-semibold">Verification</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Status: {humanizeStatus(formulation.verification.status)} · solver outcome:{' '}
            {formulation.metadata.solverOutcome}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Model identity: {formulation.metadata.modelIdentity}
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {checkEntries.map((check) => (
              <li key={check.key}>
                {check.label}: {humanizeStatus(check.status)}
              </li>
            ))}
          </ul>
          {formulation.metadata.modelFingerprint && (
            <p className="mt-2 truncate font-mono text-[11px] text-muted-foreground">
              Model fingerprint: {formulation.metadata.modelFingerprint}
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold">Ration table</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Quantities and nutrient contributions are read directly from the verified engine
          presentation; values are not recalculated in the browser. Zero-quantity rows are
          preserved.
        </p>
        <div
          className="mt-3 overflow-x-auto"
          role="region"
          aria-label="Formulation ingredients and daily totals"
          tabIndex={0}
        >
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">Formulation ingredients and daily totals</caption>
            <thead>
              <tr className="border-b border-border text-left text-xs tracking-wide uppercase text-muted-foreground">
                <th scope="col" className="py-2 pr-3">
                  Feed
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  Daily quantity
                </th>
                <th scope="col" className="py-2 pr-3">
                  Basis &amp; unit
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  CP contribution
                </th>
                <th scope="col" className="py-2 text-right">
                  DE contribution
                </th>
              </tr>
            </thead>
            <tbody>
              {formulation.ingredients.map((ingredient) => (
                <tr key={ingredient.ingredientId} className="border-b border-border/60">
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    {ingredient.displayName ?? ingredient.sourceFeedId}
                    <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
                      {ingredient.sourceFeedId}
                    </span>
                  </th>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {ingredient.quantityDisplay}
                  </td>
                  <td className="py-2 pr-3 text-xs text-muted-foreground">
                    {formatBasis(ingredient.quantityBasis)} · {ingredient.quantityUnit}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {ingredient.cpContributionDisplay} g/day
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {ingredient.deContributionDisplay} Mcal/day
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border font-semibold">
                <th scope="row" className="py-2 pr-3 text-left">
                  Total
                </th>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {formulation.totals.quantityDisplay}
                </td>
                <td className="py-2 pr-3 text-xs font-normal text-muted-foreground">
                  {totalBasis} · {formulation.totals.quantityUnit}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {formulation.totals.cpDisplay} g/day
                </td>
                <td className="py-2 text-right tabular-nums">
                  {formulation.totals.deDisplay} Mcal/day
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Total as-fed:{' '}
          {formulation.totals.asFedQuantity.kind === 'present'
            ? `${formulation.totals.asFedQuantityDisplay} kg/day`
            : 'not available'}{' '}
          · Total DM:{' '}
          {formulation.totals.dmQuantity.kind === 'present'
            ? `${formulation.totals.dmQuantityDisplay} kg/day`
            : 'not available — canonical DM missing or zero for at least one selected feed; no conversion applied'}
          {formulation.totals.cost.kind === 'present'
            ? ` · Total cost: ${formulation.totals.costDisplay}`
            : ''}
        </p>
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold">Constraints</h3>
        <div
          className="mt-3 overflow-x-auto"
          role="region"
          aria-label="DFI, CP, and DE constraints"
          tabIndex={0}
        >
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <caption className="sr-only">DFI, CP, and DE constraints</caption>
            <thead>
              <tr className="border-b border-border text-left text-xs tracking-wide uppercase text-muted-foreground">
                <th scope="col" className="py-2 pr-3">
                  Constraint
                </th>
                <th scope="col" className="py-2 pr-3">
                  Required / bounds
                </th>
                <th scope="col" className="py-2 pr-3 text-right">
                  Actual
                </th>
                <th scope="col" className="py-2">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {formulation.constraints.map((constraint) => (
                <ConstraintRow key={constraint.id} constraint={constraint} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DiagnosticList
        title="Warnings"
        items={formulation.warnings.map((entry) => ({
          code: entry.code,
          message: entry.message,
          feedId: entry.feedId,
          constraintId: entry.constraintId,
        }))}
      />

      <DiagnosticList
        title="Diagnostics"
        items={formulation.diagnostics.map((entry) => ({
          code: entry.code,
          message: entry.message,
          feedId: entry.feedId,
          constraintId: entry.constraintId,
        }))}
      />
    </section>
  );
}
