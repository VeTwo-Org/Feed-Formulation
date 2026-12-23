import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { goat } from "@/lib/species";

export const metadata: Metadata = {
  title: "Goat Formulation | Feed Formulation",
  description: "Goat formulation table with the species feed parameters.",
};

export default function GoatFormulationPage() {
  return <SpeciesFormulationPage species={goat} />;
}
