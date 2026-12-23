import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { rabbit } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Rabbit Formulation | Nutrix",
  description: "Create a mock rabbit feed formulation draft.",
};

export default function RabbitFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={rabbit} />;
}
