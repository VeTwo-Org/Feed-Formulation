import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { goat } from "@/lib/species";

export const metadata: Metadata = {
  title: "Goat | Feed Formulation",
  description: goat.description,
};

export default function GoatPage() {
  return <SpeciesView species={goat} />;
}
