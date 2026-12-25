import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { dairy } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Dairy Formulation | Nutrix",
  description: "Create a mock dairy feed formulation draft.",
};

export default function DairyFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={dairy} />;
}
