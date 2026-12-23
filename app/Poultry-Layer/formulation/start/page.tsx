import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { poultryLayer } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Layer Formulation | Nutrix",
  description: "Create a mock layer feed formulation draft.",
};

export default function LayerFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={poultryLayer} />;
}
