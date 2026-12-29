'use client';

import { SpeciesCard } from '@/components/SpeciesCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { speciesList } from '@/lib/species';

const groups = [
  { value: 'all', label: 'All species', routes: null },
  { value: 'cattle', label: 'Cattle', routes: ['Dairy', 'Beef'] },
  {
    value: 'small-ruminants',
    label: 'Sheep & goat',
    routes: ['Sheep', 'Goat'],
  },
  {
    value: 'poultry',
    label: 'Poultry',
    routes: ['Poultry-Layer', 'Poultry-Broiler'],
  },
  { value: 'other', label: 'Horse & rabbit', routes: ['Horse', 'Rabbit'] },
] as const;

export function SpeciesExplorer({
  feedAvailability,
}: {
  feedAvailability?: Record<string, boolean>;
}) {
  return (
    <Tabs defaultValue="all" className="mt-6 flex w-full flex-col gap-0">
      {/* Tab list: full-width, horizontally scrollable on mobile with a right-side fade mask */}
      <div className="relative w-full min-w-0">
        <TabsList
          variant="line"
          className="w-full min-w-0 justify-start gap-6 overflow-x-auto border-b border-border bg-transparent px-0 sm:gap-10 [&::-webkit-scrollbar]:hidden"
        >
          {groups.map((group) => (
            <TabsTrigger
              key={group.value}
              value={group.value}
              className="flex-none rounded-none px-0 pb-3 text-sm text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
            >
              {group.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* Right-side gradient fade to hint at overflow on mobile */}
        <div
          className="pointer-events-none absolute top-0 right-0 h-full w-10 bg-gradient-to-l from-background to-transparent sm:hidden"
          aria-hidden
        />
      </div>

      {groups.map((group) => {
        const items = group.routes
          ? speciesList.filter((species) =>
              (group.routes as readonly string[]).includes(species.route)
            )
          : speciesList;

        return (
          <TabsContent
            key={group.value}
            value={group.value}
            className="mt-8 grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {items.map((species) => (
              <SpeciesCard
                key={species.route}
                species={species}
                hasFeedData={feedAvailability?.[species.route] ?? true}
              />
            ))}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
