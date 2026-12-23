import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { poultryBroiler } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Broiler Formulation | Nutrix",
  description: "Create a mock broiler feed formulation draft.",
};

export default function BroilerFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={poultryBroiler} />;
}
