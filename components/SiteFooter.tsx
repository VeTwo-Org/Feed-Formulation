import Link from 'next/link';
import { Leaf } from 'lucide-react';

import { speciesList } from '@/lib/species';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Leaf className="size-4" aria-hidden />
              </span>
              <span className="text-sm font-semibold">Feed Formulation</span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              Species-specific feed formulation references for veterinary learning and feed program
              planning.
            </p>
            <Link
              href="/learn"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Browse workflow guides
              <span aria-hidden>→</span>
            </Link>
          </div>

          <nav aria-label="Species" className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
            {speciesList.map((species) => (
              <Link
                key={species.route}
                href={`/${species.route}`}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {species.shortName}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-border pt-5 text-xs text-muted-foreground">
          © {new Date().getFullYear()} VetTwo Feed Formulation.
        </div>
      </div>
    </footer>
  );
}
