import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { accentStyles, type Species } from "@/lib/species";
import { cn } from "@/lib/utils";

export function SpeciesCard({ species }: { species: Species }) {
  const Icon = species.icon;
  const accent = accentStyles[species.accent];

  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden transition-[border-color,box-shadow] duration-300 hover:shadow-[var(--shadow-elevated)]",
        accent.hover
      )}
    >
      <CardContent className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-muted">
          <Image
            src={species.image.src}
            alt={species.image.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Badge
            variant="outline"
            className={cn("gap-1.5 border-transparent", accent.chip)}
          >
            <Icon className="size-3.5" aria-hidden />
            {species.category}
          </Badge>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Sparkles className="size-3.5 text-accent" aria-hidden />
            <span className="text-xs font-medium text-secondary-foreground">
              Field guide
            </span>
          </div>
        </div>

        <div className="flex-1">
          <h3 className="font-display text-[1.4rem] leading-tight font-semibold tracking-[-0.015em]">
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

        <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center">
          <Button asChild size="sm" className="flex-1">
            <Link href={`/${species.route}`}>
              View page
              <ArrowRight
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/${species.route}/formulation/start`}>
              Start formulation
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
