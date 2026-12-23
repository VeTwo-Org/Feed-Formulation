import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { sheep } from "@/lib/species";

export const metadata: Metadata = {
  title: "Sheep Formulation | Feed Formulation",
  description: "Sheep formulation table with the species feed parameters.",
};

export default function SheepFormulationPage() {
  return <SpeciesFormulationPage species={sheep} />;
}
