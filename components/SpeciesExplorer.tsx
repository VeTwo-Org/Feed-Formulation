"use client";

import { SpeciesCard } from "@/components/SpeciesCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { speciesList } from "@/lib/species";

const groups = [
  { value: "all", label: "All species", routes: null },
  { value: "cattle", label: "Cattle", routes: ["Dairy", "Beef"] },
  {
    value: "small-ruminants",
    label: "Sheep & goat",
    routes: ["Sheep", "Goat"],
  },
  {
    value: "poultry",
    label: "Poultry",
    routes: ["Poultry-Layer", "Poultry-Broiler"],
  },
  { value: "other", label: "Horse & rabbit", routes: ["Horse", "Rabbit"] },
] as const;

export function SpeciesExplorer() {
  return (
    <Tabs defaultValue="all" className="mt-6 gap-0">
      <TabsList className="w-full justify-start gap-5 border-b border-border sm:gap-8">
        {groups.map((group) => (
          <TabsTrigger
            key={group.value}
            value={group.value}
            className="flex-none rounded-none border-b-2 border-transparent px-0 pb-3 text-sm text-muted-foreground hover:text-foreground data-[state=active]:border-accent data-[state=active]:text-foreground"
          >
            {group.label}
          </TabsTrigger>
        ))}
      </TabsList>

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
            className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {items.map((species) => (
              <SpeciesCard key={species.route} species={species} />
            ))}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
