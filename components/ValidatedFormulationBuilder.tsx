"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getRequiredFieldsForStatus,
  getOptionalFieldsForStatus,
  getNumericBoundsForStatus,
  mapIssuesToFieldErrors,
  getFieldError,
  getFeedIneligibilityReason,
  RequestCounter,
  type FieldError,
  type PipelineInput,
  type StatusInputRequirements,
  type AnimalStatusOption,
  type CandidateListResult,
} from "@/lib/validation";
import {
  serverValidateBusinessInput,
  serverGetStatusOptions,
  serverGetStatusRequirements,
  serverEvaluateFeeds,
} from "@/app/actions/validation";

type DraftFeed = {
  id: number;
  name: string;
  amount: string;
};

const FIELD_LABELS: Record<string, string> = {
  ageInMonths: "Age (months)",
  productionCategory: "Production category",
  workIntensity: "Work intensity",
  maintenanceLevel: "Maintenance level",
  sex: "Sex",
  isBreeding: "Breeding",
  pregnantMonth: "Pregnant month",
  pregnancyMonth: "Pregnancy month",
  lactatingMonth: "Lactating month",
  lactationMonth: "Lactation month",
  breedingStatus: "Breeding status",
  working: "Working",
};

const ENUM_OPTIONS: Record<string, { value: string; label: string }[]> = {
  productionCategory: [
    { value: "worker", label: "Worker" },
    { value: "maintained", label: "Maintained" },
    { value: "breeder", label: "Breeder" },
  ],
  workIntensity: [
    { value: "light", label: "Light" },
    { value: "moderate", label: "Moderate" },
    { value: "heavy", label: "Heavy" },
    { value: "very_heavy", label: "Very heavy" },
  ],
  maintenanceLevel: [
    { value: "minimum", label: "Minimum" },
    { value: "average", label: "Average" },
    { value: "high", label: "High" },
  ],
  sex: [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "gelding", label: "Gelding" },
  ],
  breedingStatus: [
    { value: "breeding", label: "Breeding" },
    { value: "nonbreeding", label: "Non-breeding" },
    { value: "pregnant", label: "Pregnant" },
    { value: "lactating", label: "Lactating" },
  ],
};

export function ValidatedFormulationBuilder({
  speciesName,
  availableFeeds,
}: {
  speciesName: string;
  availableFeeds: string[];
}) {
  const [statusId, setStatusId] = useState("");
  const [params, setParams] = useState<Record<string, string>>({});
  const [feedName, setFeedName] = useState(availableFeeds[0] ?? "");
  const [amount, setAmount] = useState("");
  const [draftFeeds, setDraftFeeds] = useState<DraftFeed[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const [statusOptions, setStatusOptions] = useState<AnimalStatusOption[]>([]);
  const [statusRequirements, setStatusRequirements] = useState<StatusInputRequirements | null>(null);
  const [feedEligibility, setFeedEligibility] = useState<CandidateListResult | null>(null);

  const requestCounter = useRef(new RequestCounter());

  // Load status options on mount
  useEffect(() => {
    serverGetStatusOptions().then((opts) => setStatusOptions(opts as AnimalStatusOption[]));
  }, []);

  const requiredFields = statusRequirements ? getRequiredFieldsForStatus(statusRequirements) : [];
  const optionalFields = statusRequirements ? getOptionalFieldsForStatus(statusRequirements) : [];
  const bounds = statusRequirements ? getNumericBoundsForStatus(statusRequirements) : {};

  const handleStatusChange = useCallback(
    (newStatus: string) => {
      setStatusId(newStatus);
      setFieldErrors((prev) =>
        prev.filter((e) => {
          const newRequired = newStatus
            ? (statusRequirements ? getRequiredFieldsForStatus(statusRequirements) : [])
            : [];
          const newOptional = newStatus
            ? (statusRequirements ? getOptionalFieldsForStatus(statusRequirements) : [])
            : [];
          const applicable = [...newRequired, ...newOptional];
          return applicable.includes(e.field);
        }),
      );
      setFormError(null);
      setResult(null);

      // Load requirements and feed eligibility for new status
      if (newStatus) {
        serverGetStatusRequirements(newStatus).then((reqs) => {
          setStatusRequirements(reqs as StatusInputRequirements | null);
        });
        serverEvaluateFeeds(newStatus, availableFeeds).then((elig) => {
          setFeedEligibility(elig as CandidateListResult);
        });
      } else {
        setStatusRequirements(null);
        setFeedEligibility(null);
      }
    },
    [availableFeeds, statusRequirements],
  );

  const handleParamChange = useCallback(
    (field: string, value: string) => {
      setParams((prev) => ({ ...prev, [field]: value }));
      // Clear field error when value changes
      setFieldErrors((prev) => prev.filter((e) => e.field !== field));
    },
    [],
  );

  const handleAddFeed = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!feedName || !amount || Number(amount) <= 0) return;

      // Check if selected feed is eligible
      if (feedEligibility) {
        const feedResult = feedEligibility.results.find(
          (r) => r.feedId === feedName,
        );
        if (feedResult && !feedResult.result.valid) {
          setFormError(
            `Selected feed "${feedName}" is not eligible: ${getFeedIneligibilityReason(feedResult)}`,
          );
          return;
        }
      }

      setDraftFeeds((current) => [
        ...current,
        { id: Date.now(), name: feedName, amount },
      ]);
      setAmount("");
      setFormError(null);
    },
    [feedName, amount, feedEligibility],
  );

  const handleRemoveFeed = useCallback((id: number) => {
    setDraftFeeds((current) => current.filter((feed) => feed.id !== id));
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setSubmitting(true);
      setFormError(null);
      setFieldErrors([]);

      const requestId = requestCounter.current.next();

      try {
        // Build parameters from form state
        const parameters: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(params)) {
          if (value === "") continue;
          // Try to parse as number
          const num = Number(value);
          if (!isNaN(num) && value.trim() !== "") {
            parameters[key] = num;
          } else if (value === "true" || value === "false") {
            parameters[key] = value === "true";
          } else {
            parameters[key] = value;
          }
        }

        const pipelineInput: PipelineInput = {
          species: "horse",
          statusId,
          parameters,
          feedIds: draftFeeds.map((f) => f.name),
        };

        // Run validation pipeline via server action
        const result = await serverValidateBusinessInput(pipelineInput);

        // Check for stale result
        if (!requestCounter.current.isCurrent(requestId)) return;

        if (!result.valid) {
          const errors = mapIssuesToFieldErrors(result.issues);
          setFieldErrors(errors);
          if (errors.length > 0) {
            setFormError("Please fix the errors below before submitting.");
          }
          return;
        }

        // Validation passed — use guarded execution
        // For now, just show success (actual calculation integration
        // depends on collecting full DietFormulationInput which the
        // current form doesn't gather)
        setResult(
          `Validation passed. ${result.value.eligibleFeeds.length} eligible feeds, ${result.value.disabledFeeds.length} disabled.`,
        );
      } catch (err) {
        if (!requestCounter.current.isCurrent(requestId)) return;
        setFormError(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred.",
        );
      } finally {
        if (requestCounter.current.isCurrent(requestId)) {
          setSubmitting(false);
        }
      }
    },
    [statusId, params, draftFeeds],
  );

  const fieldClassName =
    "mt-2 h-11 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

  const renderField = (field: string, required: boolean) => {
    const label = FIELD_LABELS[field] ?? field;
    const error = getFieldError(fieldErrors, field);
    const fieldBounds = bounds[field];
    const enumOpts = ENUM_OPTIONS[field];

    return (
      <div key={field} className="text-sm font-medium">
        <Label>
          {label}
          {required && (
            <span className="ml-1 text-destructive" aria-hidden>
              *
            </span>
          )}
        </Label>
        {enumOpts ? (
          <select
            value={params[field] ?? ""}
            onChange={(e) => handleParamChange(field, e.target.value)}
            className={fieldClassName}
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
            type="number"
            value={params[field] ?? ""}
            onChange={(e) => handleParamChange(field, e.target.value)}
            placeholder={fieldBounds?.min !== undefined ? `min ${fieldBounds.min}` : ""}
            className={fieldClassName}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? `${field}-error` : undefined}
            min={fieldBounds?.min}
            max={fieldBounds?.max}
          />
        )}
        {error && (
          <p
            id={`${field}-error`}
            className="mt-1 text-xs text-destructive"
            role="alert"
          >
            {error.message}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="paper-panel p-5 sm:p-7" aria-labelledby="animal-heading">
        <p className="editorial-label text-muted-foreground">Step 01</p>
        <h2
          id="animal-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em]"
        >
          Animal details
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Enter the animal information for this {speciesName.toLowerCase()} formulation.
        </p>

        <div className="mt-6 grid gap-5">
          <div className="text-sm font-medium">
            <Label>
              Horse status
              <span className="ml-1 text-destructive" aria-hidden>
                *
              </span>
            </Label>
            <select
              value={statusId}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={fieldClassName}
              aria-required
              aria-invalid={!!getFieldError(fieldErrors, "statusId")}
            >
              <option value="">Select status</option>
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {getFieldError(fieldErrors, "statusId") && (
              <p className="mt-1 text-xs text-destructive" role="alert">
                {getFieldError(fieldErrors, "statusId")!.message}
              </p>
            )}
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

      <section className="paper-panel p-5 sm:p-7" aria-labelledby="feeds-heading">
        <p className="editorial-label text-muted-foreground">Step 02</p>
        <h2
          id="feeds-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em]"
        >
          Add feeds to the draft
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Choose from the {speciesName.toLowerCase()} feed catalog. Eligible feeds
          are selectable; ineligible feeds are disabled with a reason.
        </p>

        {availableFeeds.length > 0 ? (
          <form onSubmit={handleAddFeed} className="mt-6 grid gap-4 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
            <div className="text-sm font-medium">
              <Label>Feed</Label>
              <select
                value={feedName}
                onChange={(e) => setFeedName(e.target.value)}
                className={fieldClassName}
              >
                {availableFeeds.map((feed) => {
                  const feedResult = feedEligibility?.results.find(
                    (r) => r.feedId === feed,
                  );
                  const isIneligible = feedResult && !feedResult.result.valid;
                  const displayName = feed; // Use internal ID as fallback; display name from catalog
                  return (
                    <option
                      key={feed}
                      value={feed}
                      disabled={isIneligible}
                    >
                      {displayName}
                      {isIneligible
                        ? ` — ${getFeedIneligibilityReason(feedResult!)}`
                        : ""}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="text-sm font-medium">
              <Label>
                Draft amount
                <span className="ml-1 text-muted-foreground">(kg/day)</span>
              </Label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={fieldClassName}
              />
            </div>
            <Button type="submit" className="h-11">
              <Plus className="size-4" aria-hidden />
              Add feed
            </Button>
          </form>
        ) : (
          <p className="mt-6 rounded-sm border border-dashed border-border p-4 text-sm text-muted-foreground">
            No feed entries are available for this species yet.
          </p>
        )}

        {formError && (
          <div className="mt-4 rounded-sm border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive" role="alert">
            {formError}
          </div>
        )}

        <div className="mt-7 border-t border-border pt-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold">Draft feeds</h3>
            <span className="editorial-label text-muted-foreground">
              {draftFeeds.length} {draftFeeds.length === 1 ? "item" : "items"}
            </span>
          </div>

          {draftFeeds.length ? (
            <ul className="mt-3 divide-y divide-border">
              {draftFeeds.map((feed) => (
                <li
                  key={feed.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{feed.name}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                      {feed.amount} kg/day · draft amount
                    </p>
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
              ))}
            </ul>
          ) : (
            <p className="mt-3 border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
              No feeds added. Choose a feed above to start a draft.
            </p>
          )}
        </div>

        {result && (
          <div className="mt-5 rounded-sm border border-green-500/50 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400" role="status">
            {result}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5">
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Validating..." : "Validate inputs"}
          </Button>
        </form>
      </section>
    </div>
  );
}