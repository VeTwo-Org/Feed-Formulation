import Link from 'next/link';
import { Leaf } from 'lucide-react';

import { SiteNav } from '@/components/SiteNav';
import { ThemeToggle } from '@/components/providers/ThemeProvider';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Leaf className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Feed Formulation</span>
            <span className="text-xs text-muted-foreground">Veterinary nutrition</span>
          </span>
        </Link>

        <SiteNav />
        <ThemeToggle />
      </div>
    </header>
  );
}
