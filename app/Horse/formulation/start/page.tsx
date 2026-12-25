import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { horse } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Horse Formulation | Nutrix",
  description: "Create a horse feed formulation draft with business input validation.",
};

export default function HorseFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={horse} />;
}
