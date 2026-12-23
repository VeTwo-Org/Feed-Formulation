import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { rabbit } from "@/lib/species";

export const metadata: Metadata = {
  title: "Rabbit Formulation | Feed Formulation",
  description: "Rabbit formulation table with the species feed parameters.",
};

export default function RabbitFormulationPage() {
  return <SpeciesFormulationPage species={rabbit} />;
}
