import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { horse } from "@/lib/species";

export const metadata: Metadata = {
  title: "Horse Formulation | Nutrix",
  description: "Horse formulation table with the species feed parameters.",
};

export default function HorseFormulationPage() {
  return <SpeciesFormulationPage species={horse} />;
}
