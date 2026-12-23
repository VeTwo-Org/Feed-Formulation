import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { accentStyles, type Species } from "@/lib/species";

export function SpeciesCard({ species }: { species: Species }) {
  const Icon = species.icon;
  const accent = accentStyles[species.accent];

  return (
    <article className="group flex flex-col border-t border-border pt-5 pb-2">
      <div className="flex items-start gap-4">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-[2px] ${accent.icon}`}
        >
          <Icon className="size-5" aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <p className="editorial-label text-muted-foreground">
            {species.category}
          </p>
          <h3 className="mt-1.5 font-display text-[1.35rem] leading-tight font-semibold tracking-[-0.015em]">
            <Link
              href={`/${species.route}`}
              className="transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4"
            >
              {species.name}
            </Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {species.summary}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 pl-[3.75rem]">
        <Link
          href={`/${species.route}`}
          className="link-underline inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-accent"
        >
          View page
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
        <Link
          href={`/${species.route}/formulation/start`}
          className="link-underline inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-accent"
        >
          Start formulation
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
