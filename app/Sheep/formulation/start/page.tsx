import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { sheep } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Sheep Formulation | Nutrix",
  description: "Create a mock sheep feed formulation draft.",
};

export default function SheepFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={sheep} />;
}
