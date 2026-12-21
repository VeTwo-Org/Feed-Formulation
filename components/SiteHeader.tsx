import Link from "next/link";
import { Leaf } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/providers/ThemeProvider";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Leaf className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Feed Formulation</span>
            <span className="text-xs text-muted-foreground">
              Veterinary nutrition
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 sm:flex"
          aria-label="Main navigation"
        >
          <Button asChild variant="ghost" size="sm">
            <Link href="/">Home</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/#species">Species</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/#approach">Approach</Link>
          </Button>
        </nav>

        <Button asChild size="sm" className="sm:hidden">
          <Link href="/#species">Species</Link>
        </Button>

        <ThemeToggle />
      </div>
    </header>
  );
}
