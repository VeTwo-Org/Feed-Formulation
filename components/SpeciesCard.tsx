import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { accentStyles, type Species } from '@/lib/species';

export function SpeciesCard({ species }: { species: Species }) {
  const Icon = species.icon;
  const accent = accentStyles[species.accent];

  return (
    <Card
      className={`group flex flex-col p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${accent.hover}`}
    >
      <div className={`flex size-12 items-center justify-center rounded-2xl ${accent.icon}`}>
        <Icon className="size-6" aria-hidden />
      </div>

      <CardContent className="mt-5 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {species.category}
        </p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight">{species.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{species.summary}</p>
      </CardContent>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
        <Link
          href={`/${species.route}`}
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${accent.chip} hover:bg-accent`}
        >
          View page
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </Card>
  );
}
