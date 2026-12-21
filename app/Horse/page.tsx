import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { horse } from "@/lib/species";

export const metadata: Metadata = {
  title: "Horse | Feed Formulation",
  description: horse.description,
};

export default function HorsePage() {
  return <SpeciesView species={horse} />;
}
