import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { sheep } from "@/lib/species";

export const metadata: Metadata = {
  title: "Sheep | Nutrix",
  description: sheep.description,
};

export default function SheepPage() {
  return <SpeciesView species={sheep} />;
}
