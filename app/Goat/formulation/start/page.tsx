import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { goat } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Goat Formulation | Nutrix",
  description: "Create a mock goat feed formulation draft.",
};

export default function GoatFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={goat} />;
}
