'use client';

import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  getRequiredFieldsForStatus,
  getOptionalFieldsForStatus,
  getNumericBoundsForStatus,
  getFieldError,
  RequestCounter,
  ENUM_OPTIONS,
  FIELD_LABELS,
  buildEngineParameters,
  validateInputs,
  isFeedAlreadySelected,
  addFeedToDraft,
  removeFeedFromDraft,
  type DraftFeed,
  type FieldError,
  type StatusInputRequirements,
  type AnimalStatusOption,
} from '@/lib/validation';
import { serverGetStatusOptions, serverGetStatusRequirements } from '@/app/actions/validation';
import { formulateHorse } from '@/app/actions/formulation';
import {
  buildFormulationInputKey,
  getFeedAnalysisNotices,
  type FeedCatalogOption,
  type FormulationWebResult,
} from '@/lib/formulation-web';
import { FormulationResultPanel } from '@/components/FormulationResultPanel';

const FIELD_CLASS =
  'mt-2 h-11 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-[invalid=true]:border-destructive';

function fallbackFeedOption(id: string): FeedCatalogOption {
  return {
    id,
    name: id,
    types: [],
    cp: null,
    de: null,
    dm: null,
    hasCpAnalysis: false,
    hasDeAnalysis: false,
    hasDmAnalysis: false,
    dmConversionAvailable: false,
  };
}

function feedAnalysisSummary(feed: FeedCatalogOption): string {
  const cp = feed.cp === null ? 'CP not analyzed' : `CP ${feed.cp}% as-fed`;
  const de = feed.de === null ? 'DE not analyzed' : `DE ${feed.de} Mcal/kg as-fed`;
  const dm = feed.dm === null ? 'DM not analyzed' : `DM ${feed.dm}% of as-fed`;
  return `${cp} · ${de} · ${dm}`;
}

function FeedMetadata({ feed }: { feed: FeedCatalogOption }) {
  const notices = getFeedAnalysisNotices(feed);
  return (
    <div className="mt-3 rounded-sm border border-border bg-background/40 p-3 text-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-muted-foreground">{feed.id}</span>
        {feed.types.map((type) => (
          <span key={type} className="rounded-sm border border-border px-1.5 py-0.5">
            {type.replaceAll('_', ' ')}
          </span>
        ))}
      </div>
      <dl className="mt-2 grid gap-2 sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground">Crude protein</dt>
          <dd className="tabular-nums">
            {feed.cp === null ? 'Not analyzed' : `${feed.cp}% as-fed`}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Digestible energy</dt>
          <dd className="tabular-nums">
            {feed.de === null ? 'Not analyzed' : `${feed.de} Mcal/kg as-fed`}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Dry matter</dt>
          <dd className="tabular-nums">
            {feed.dm === null ? 'Not analyzed' : `${feed.dm}% of as-fed`}
          </dd>
        </div>
      </dl>
      {notices.length > 0 && (
        <ul className="mt-2 space-y-1 text-muted-foreground">
          {notices.map((notice) => (
            <li key={notice}>{notice}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ValidatedFormulationBuilder({
  speciesName,
  availableFeeds,
  feedOptions,
}: {
  speciesName: string;
  availableFeeds: string[];
  feedOptions?: ReadonlyArray<FeedCatalogOption>;
}) {
  const [statusId, setStatusId] = useState('');
  const [params, setParams] = useState<Record<string, string>>({});
  const [feedId, setFeedId] = useState(availableFeeds[0] ?? '');
  const [feedSearch, setFeedSearch] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [season, setSeason] = useState('');
  const [draftFeeds, setDraftFeeds] = useState<DraftFeed[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FormulationWebResult | null>(null);
  const [resultInputKey, setResultInputKey] = useState<string | null>(null);
  const [lastAttemptFailed, setLastAttemptFailed] = useState(false);
  const [lastFailure, setLastFailure] = useState<FormulationWebResult | null>(null);

  const [statusOptions, setStatusOptions] = useState<AnimalStatusOption[]>([]);
  const [statusOptionsLoaded, setStatusOptionsLoaded] = useState(false);
  const [statusRequirements, setStatusRequirements] = useState<StatusInputRequirements | null>(
    null
  );

  const requestCounter = useRef(new RequestCounter());
  const requirementRequest = useRef(0);
  const submittingRef = useRef(false);
  const draftId = useRef(0);

  const resolvedFeedOptions = useMemo(
    () => feedOptions ?? availableFeeds.map(fallbackFeedOption),
    [feedOptions, availableFeeds]
  );

  useEffect(() => {
    let active = true;
    serverGetStatusOptions()
      .then((opts) => {
        if (!active) return;
        setStatusOptions(opts as AnimalStatusOption[]);
        setStatusOptionsLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setStatusOptionsLoaded(true);
        setFormError('Could not load Horse statuses. Reload the page and try again.');
      });
    return () => {
      active = false;
    };
  }, []);

  const requiredFields = getRequiredFieldsForStatus(statusRequirements);
  const optionalFields = useMemo(
    () =>
      getOptionalFieldsForStatus(statusRequirements).filter(
        (field) => !requiredFields.includes(field)
      ),
    [statusRequirements, requiredFields]
  );
  const bounds = getNumericBoundsForStatus(statusRequirements);

  const currentInputKey = buildFormulationInputKey({
    statusId,
    weightKg,
    season,
    parameters: params,
    feedIds: draftFeeds.map((feed) => feed.feedId),
  });
  const resultStale =
    result !== null && resultInputKey !== null && resultInputKey !== currentInputKey;

  const handleStatusChange = useCallback(
    (newStatus: string) => {
      if (newStatus !== statusId) {
        // Status-specific parameter fields are never carried across statuses.
        setParams({});
      }
      setStatusId(newStatus);
      setFieldErrors([]);
      setFormError(null);
      setLastAttemptFailed(false);
      setStatusRequirements(null);
      const reqId = ++requirementRequest.current;

      if (!newStatus) return;

      serverGetStatusRequirements(newStatus)
        .then((response) => {
          if (requirementRequest.current !== reqId) return;
          setStatusRequirements(
            response?.exists && response.requirements
              ? (response.requirements as StatusInputRequirements)
              : null
          );
        })
        .catch(() => {
          if (requirementRequest.current !== reqId) return;
          setStatusRequirements(null);
          setFormError('Could not load the required fields for this status. Try again.');
        });
    },
    [statusId]
  );

  const handleParamChange = useCallback((field: string, value: string) => {
    setParams((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => prev.filter((error) => error.field !== field));
    setFormError(null);
    setLastAttemptFailed(false);
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((prev) => prev.filter((error) => error.field !== field));
    setFormError(null);
  }, []);

  const handleAddFeed = useCallback(
    (activeFeedId: string) => {
      if (!activeFeedId) return;

      if (isFeedAlreadySelected(draftFeeds, activeFeedId)) {
        setFormError('This feed is already selected.');
        return;
      }

      const selected = resolvedFeedOptions.find((feed) => feed.id === activeFeedId);
      const result = addFeedToDraft(
        draftFeeds,
        activeFeedId,
        selected?.name ?? activeFeedId,
        draftId.current
      );
      if (result === null) {
        setFormError('This feed is already selected.');
        return;
      }
      setDraftFeeds(result.draftFeeds);
      draftId.current = result.nextId;
      setFeedSearch('');
      setFeedId(availableFeeds[0] ?? '');
      setFormError(null);
      setLastAttemptFailed(false);
    },
    [availableFeeds, draftFeeds, resolvedFeedOptions]
  );

  const handleRemoveFeed = useCallback(
    (id: number) => {
      setDraftFeeds(removeFeedFromDraft(draftFeeds, id));
      setFormError(null);
      setLastAttemptFailed(false);
    },
    [draftFeeds]
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (submittingRef.current) return;

      setFormError(null);
      setFieldErrors([]);

      const parameters = buildEngineParameters(params);
      const localErrors = validateInputs({
        statusId,
        weightKg,
        season,
        rawParameters: params,
        requiredFields,
        optionalFields,
        bounds,
        draftFeeds,
      });
      if (localErrors.length > 0) {
        setFieldErrors(localErrors);
        setFormError('Fix the highlighted fields before running the formulation.');
        return;
      }

      const submittedKey = buildFormulationInputKey({
        statusId,
        weightKg,
        season,
        parameters: params,
        feedIds: draftFeeds.map((feed) => feed.feedId),
      });

      submittingRef.current = true;
      setSubmitting(true);
      setLastFailure(null);
      const requestId = requestCounter.current.next();
      const weight = Number(weightKg);

      try {
        const pipelineResult = await formulateHorse({
          species: 'horse',
          parameters,
          weightKg: weight,
          season: season as 'summer' | 'winter',
          feedIds: draftFeeds.map((feed) => feed.feedId),
          expectedStatusId: statusId,
        });

        if (!requestCounter.current.isCurrent(requestId)) return;

        if (pipelineResult.ok) {
          setResult(pipelineResult);
          setResultInputKey(submittedKey);
          setLastAttemptFailed(false);
          setLastFailure(null);
          setFormError(null);
        } else {
          // A failed attempt must not overwrite the last successful result or
          // relabel it stale. Keep the previous result and mark this attempt failed.
          setLastAttemptFailed(true);
          setLastFailure(pipelineResult);
          setFormError(pipelineResult.message);
        }
      } catch {
        if (!requestCounter.current.isCurrent(requestId)) return;
        const message = 'An unexpected error occurred while running the formulation.';
        setLastAttemptFailed(true);
        setLastFailure({
          ok: false,
          stage: 'input',
          code: 'INTERNAL_ERROR',
          message,
          diagnostics: [],
        });
        setFormError(message);
      } finally {
        if (requestCounter.current.isCurrent(requestId)) {
          submittingRef.current = false;
          setSubmitting(false);
        }
      }
    },
    [draftFeeds, params, season, statusId, validateInputs, weightKg]
  );

  const renderField = (field: string, required: boolean) => {
    const label = FIELD_LABELS[field] ?? field;
    const error = getFieldError(fieldErrors, field);
    const fieldBounds = bounds[field];
    const enumOpts = ENUM_OPTIONS[field];

    return (
      <div key={field} className="text-sm font-medium">
        <Label htmlFor={`param-${field}`}>
          {label}
          {required && (
            <span className="ml-1 text-destructive" aria-hidden>
              *
            </span>
          )}
        </Label>
        {enumOpts ? (
          <select
            id={`param-${field}`}
            value={params[field] ?? ''}
            onChange={(e) => handleParamChange(field, e.target.value)}
            className={FIELD_CLASS}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? `${field}-error` : undefined}
          >
            <option value="">Select {label.toLowerCase()}</option>
            {enumOpts.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <Input
            id={`param-${field}`}
            type="number"
            value={params[field] ?? ''}
            onChange={(e) => handleParamChange(field, e.target.value)}
            placeholder={fieldBounds?.min !== undefined ? `min ${fieldBounds.min}` : ''}
            className={FIELD_CLASS}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? `${field}-error` : undefined}
            min={fieldBounds?.min}
            max={fieldBounds?.max}
          />
        )}
        {error && (
          <p id={`${field}-error`} className="mt-1 text-xs text-destructive" role="alert">
            {error.message}
          </p>
        )}
      </div>
    );
  };

  const normalizedSearch = feedSearch.trim().toLowerCase();
  const filteredFeedOptions = resolvedFeedOptions.filter((feed) => {
    if (!normalizedSearch) return true;
    return (
      feed.name.toLowerCase().includes(normalizedSearch) ||
      feed.id.toLowerCase().includes(normalizedSearch) ||
      feed.types.some((type) => type.toLowerCase().includes(normalizedSearch))
    );
  });
  const activeFeedId = filteredFeedOptions.some((feed) => feed.id === feedId)
    ? feedId
    : (filteredFeedOptions[0]?.id ?? '');
  const activeFeed = resolvedFeedOptions.find((feed) => feed.id === activeFeedId) ?? null;
  const activeAlreadySelected = draftFeeds.some((feed) => feed.feedId === activeFeedId);

  return (
    <div className="mt-10 space-y-6">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="paper-panel min-w-0 p-5 sm:p-7" aria-labelledby="animal-heading">
          <p className="editorial-label text-muted-foreground">Step 01</p>
          <h2
            id="animal-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em]"
          >
            Animal details
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Enter the animal information for this {speciesName.toLowerCase()} formulation. Required
            fields change with the selected canonical status.
          </p>

          <div className="mt-6 grid gap-5">
            <div className="text-sm font-medium">
              <Label htmlFor="horse-status">
                Horse status
                <span className="ml-1 text-destructive" aria-hidden>
                  *
                </span>
              </Label>
              <select
                id="horse-status"
                value={statusId}
                onChange={(e) => handleStatusChange(e.target.value)}
                className={FIELD_CLASS}
                aria-required
                aria-invalid={!!getFieldError(fieldErrors, 'statusId')}
                aria-describedby={
                  getFieldError(fieldErrors, 'statusId') ? 'statusId-error' : undefined
                }
              >
                <option value="">
                  {statusOptionsLoaded ? 'Select status' : 'Loading statuses…'}
                </option>
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {getFieldError(fieldErrors, 'statusId') && (
                <p id="statusId-error" className="mt-1 text-xs text-destructive" role="alert">
                  {getFieldError(fieldErrors, 'statusId')!.message}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="text-sm font-medium">
                <Label htmlFor="body-weight">
                  Body weight (kg)
                  <span className="ml-1 text-destructive" aria-hidden>
                    *
                  </span>
                </Label>
                <Input
                  id="body-weight"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  value={weightKg}
                  onChange={(e) => {
                    setWeightKg(e.target.value);
                    clearFieldError('weightKg');
                    setLastAttemptFailed(false);
                  }}
                  placeholder="e.g. 500"
                  className={FIELD_CLASS}
                  aria-required
                  aria-invalid={!!getFieldError(fieldErrors, 'weightKg')}
                  aria-describedby={
                    getFieldError(fieldErrors, 'weightKg') ? 'weightKg-error' : undefined
                  }
                />
                {getFieldError(fieldErrors, 'weightKg') && (
                  <p id="weightKg-error" className="mt-1 text-xs text-destructive" role="alert">
                    {getFieldError(fieldErrors, 'weightKg')!.message}
                  </p>
                )}
              </div>

              <div className="text-sm font-medium">
                <Label htmlFor="season">
                  Season
                  <span className="ml-1 text-destructive" aria-hidden>
                    *
                  </span>
                </Label>
                <select
                  id="season"
                  value={season}
                  onChange={(e) => {
                    setSeason(e.target.value);
                    clearFieldError('season');
                    setLastAttemptFailed(false);
                  }}
                  className={FIELD_CLASS}
                  aria-required
                  aria-invalid={!!getFieldError(fieldErrors, 'season')}
                  aria-describedby={
                    getFieldError(fieldErrors, 'season') ? 'season-error' : undefined
                  }
                >
                  <option value="">Select season</option>
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                </select>
                {getFieldError(fieldErrors, 'season') && (
                  <p id="season-error" className="mt-1 text-xs text-destructive" role="alert">
                    {getFieldError(fieldErrors, 'season')!.message}
                  </p>
                )}
              </div>
            </div>

            {statusId && requiredFields.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                {requiredFields.map((field) => renderField(field, true))}
              </div>
            )}

            {statusId && optionalFields.length > 0 && (
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
                  Optional fields
                </summary>
                <div className="mt-3 grid gap-5 sm:grid-cols-2">
                  {optionalFields.map((field) => renderField(field, false))}
                </div>
              </details>
            )}
          </div>
        </section>

        <section className="paper-panel min-w-0 p-5 sm:p-7" aria-labelledby="feeds-heading">
          <p className="editorial-label text-muted-foreground">Step 02</p>
          <h2
            id="feeds-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em]"
          >
            Select feeds
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Search the canonical {speciesName.toLowerCase()} catalog and add feeds in any order.
            Feed analysis is shown with its unit and as-fed basis; amounts are solver outputs, not
            inputs. Per-feed quantity limits are not part of the current engine contract and are not
            applied.
          </p>

          {resolvedFeedOptions.length > 0 ? (
            <div className="mt-6 grid gap-4">
              <div className="text-sm font-medium">
                <Label htmlFor="feed-search">Search feeds</Label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 mt-1 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    id="feed-search"
                    type="search"
                    value={feedSearch}
                    onChange={(e) => setFeedSearch(e.target.value)}
                    placeholder="Search by name, id, or feed type"
                    className={`${FIELD_CLASS} pl-9`}
                  />
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleAddFeed(activeFeedId);
                }}
                className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"
              >
                <div className="text-sm font-medium">
                  <Label htmlFor="feed-select">Feed</Label>
                  <select
                    id="feed-select"
                    value={activeFeedId}
                    onChange={(e) => setFeedId(e.target.value)}
                    className={FIELD_CLASS}
                    disabled={filteredFeedOptions.length === 0}
                  >
                    {filteredFeedOptions.length === 0 ? (
                      <option value="">No feeds match your search</option>
                    ) : (
                      filteredFeedOptions.map((feed) => (
                        <option key={feed.id} value={feed.id}>
                          {feed.name}
                          {draftFeeds.some((draft) => draft.feedId === feed.id)
                            ? ' (already added)'
                            : ''}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <Button
                  type="submit"
                  className="h-11"
                  disabled={!activeFeedId || filteredFeedOptions.length === 0}
                >
                  <Plus className="size-4" aria-hidden />
                  Add feed
                </Button>
              </form>

              {activeFeed && (
                <div aria-live="polite">
                  <FeedMetadata feed={activeFeed} />
                  {activeAlreadySelected && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      This feed is already in the draft; remove it first to add it again.
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-6 rounded-sm border border-dashed border-border p-4 text-sm text-muted-foreground">
              No feed entries are available for this species yet.
            </p>
          )}

          {formError && (
            <div
              className="mt-4 rounded-sm border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {formError}
            </div>
          )}

          <div className="mt-7 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold">Draft feeds</h3>
              <span className="editorial-label text-muted-foreground">
                {draftFeeds.length} {draftFeeds.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {draftFeeds.length ? (
              <ul className="mt-3 divide-y divide-border">
                {draftFeeds.map((feed) => {
                  const option =
                    resolvedFeedOptions.find((candidate) => candidate.id === feed.feedId) ?? null;
                  return (
                    <li key={feed.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{feed.name}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {feed.feedId}
                        </p>
                        {option && (
                          <>
                            <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                              {feedAnalysisSummary(option)}
                            </p>
                            {getFeedAnalysisNotices(option).map((notice) => (
                              <p key={notice} className="mt-0.5 text-xs text-muted-foreground">
                                {notice}
                              </p>
                            ))}
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeed(feed.id)}
                        aria-label={`Remove ${feed.name}`}
                        className="flex size-9 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                No feeds added. Choose a feed above to start a draft.
              </p>
            )}
            {getFieldError(fieldErrors, 'feedIds') && (
              <p className="mt-2 text-xs text-destructive" role="alert">
                {getFieldError(fieldErrors, 'feedIds')!.message}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5" aria-busy={submitting}>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Formulating…' : 'Formulate (feasibility-only)'}
            </Button>
            {submitting && (
              <p className="mt-2 text-xs text-muted-foreground" role="status">
                Calculating your formulation…
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              The server runs the verified Horse engine with an explicit feasibility-only objective.
              Least-cost is not evaluated, and no cost, price, or DM conversion is assumed.
            </p>
          </form>
        </section>
      </div>

      {result && (
        <div aria-live="polite" className="min-w-0 space-y-4">
          {lastAttemptFailed && (
            <div
              className="rounded-sm border border-destructive/50 bg-destructive/10 p-3 text-sm"
              role="status"
            >
              <p className="font-medium text-destructive">The last formulation attempt failed.</p>
              <p className="mt-1 text-muted-foreground">
                Your previous result is still shown and may be stale if your inputs have changed.
                Correct the inputs and formulate again.
              </p>
            </div>
          )}
          <FormulationResultPanel result={result} stale={resultStale} />
        </div>
      )}
      {!result && lastFailure && (
        <div aria-live="polite" className="min-w-0">
          <FormulationResultPanel result={lastFailure} stale={false} />
        </div>
      )}
    </div>
  );
}
