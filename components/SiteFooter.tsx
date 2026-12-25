import Link from "next/link";
import { Leaf } from "lucide-react";

import { TextOutlineGlow } from "@/components/grootstudio/text-outline-glow";
import { speciesList } from "@/lib/species";

const BRAND_GLOW_COLORS = [
  "var(--primary-foreground)",
  "var(--color-ink-300)",
  "var(--color-ink-400)",
  "var(--color-ink-500)",
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-primary bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1240px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center border border-primary-foreground/25 bg-primary-foreground/10">
                <Leaf className="size-4" aria-hidden />
              </span>
              <TextOutlineGlow
                text="VeTwo / Nutrix"
                fontSize={32}
                duration={0.25}
                colors={BRAND_GLOW_COLORS}
                textFill="var(--primary-foreground)"
                className="h-[72px] w-[216px]"
              />
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-primary-foreground/75">
              A field guide to species-specific feed formulation for veterinary
              students, pairing ration priorities with transparent workflow
              guides, formulas, and data provenance.
            </p>
            <p className="editorial-label mt-6 text-primary-foreground/55">
              Seven species · One formulation method
            </p>
          </div>

          <nav
            aria-label="Species"
            className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3"
          >
            {speciesList.map((species) => (
              <Link
                key={species.route}
                href={`/${species.route}`}
                className="w-fit text-sm text-primary-foreground/75 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
              >
                {species.shortName}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VeTwo / Nutrix.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/learn"
              className="underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
            >
              Learning hub
            </Link>
            <Link
              href="/#species"
              className="underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
            >
              Species index
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
