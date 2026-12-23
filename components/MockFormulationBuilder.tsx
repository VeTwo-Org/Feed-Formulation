"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type DraftFeed = {
  id: number;
  name: string;
  amount: string;
};

export function MockFormulationBuilder({
  speciesName,
  availableFeeds,
}: {
  speciesName: string;
  availableFeeds: string[];
}) {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [weight, setWeight] = useState("");
  const [feedName, setFeedName] = useState(availableFeeds[0] ?? "");
  const [amount, setAmount] = useState("");
  const [draftFeeds, setDraftFeeds] = useState<DraftFeed[]>([]);

  function addFeed(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!feedName || !amount || Number(amount) <= 0) return;

    setDraftFeeds((current) => [
      ...current,
      { id: Date.now(), name: feedName, amount },
    ]);
    setAmount("");
  }

  function removeFeed(id: number) {
    setDraftFeeds((current) => current.filter((feed) => feed.id !== id));
  }

  const fieldClassName =
    "mt-2 h-11 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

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
          Enter the animal information for this {speciesName.toLowerCase()} draft.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Age
            <span className="ml-1 text-muted-foreground">(months)</span>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="e.g. 24"
              className={fieldClassName}
            />
          </label>

          <label className="text-sm font-medium">
            Sex
            <select
              value={sex}
              onChange={(event) => setSex(event.target.value)}
              className={fieldClassName}
            >
              <option value="">Select sex</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="unspecified">Not specified</option>
            </select>
          </label>

          <label className="text-sm font-medium sm:col-span-2">
            Body weight
            <span className="ml-1 text-muted-foreground">(kg)</span>
            <input
              type="number"
              min="0"
              step="0.1"
              inputMode="decimal"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              placeholder="e.g. 450"
              className={fieldClassName}
            />
          </label>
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
          Choose from the {speciesName.toLowerCase()} feed catalog and enter a
          draft amount. You can add or remove rows freely.
        </p>

        {availableFeeds.length > 0 ? (
          <form onSubmit={addFeed} className="mt-6 grid gap-4 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
            <label className="text-sm font-medium">
              Feed
              <select
                required
                value={feedName}
                onChange={(event) => setFeedName(event.target.value)}
                className={fieldClassName}
              >
                {availableFeeds.map((feed) => (
                  <option key={feed} value={feed}>
                    {feed}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Draft amount
              <span className="ml-1 text-muted-foreground">(kg/day)</span>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                className={fieldClassName}
              />
            </label>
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
                    onClick={() => removeFeed(feed.id)}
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

        <p className="mt-5 border-l-2 border-accent pl-3 text-xs leading-relaxed text-muted-foreground">
          Demo workspace: this page stores a draft in the current browser view. It
          does not balance nutrients, validate requirements, or calculate a
          recommendation.
        </p>
      </section>
    </div>
  );
}
