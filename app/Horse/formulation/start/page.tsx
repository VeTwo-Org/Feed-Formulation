import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { horse } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Horse Formulation | Nutrix",
  description: "Create a mock horse feed formulation draft.",
};

export default function HorseFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={horse} />;
}
