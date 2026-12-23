import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { dairy } from "@/lib/species";

export const metadata: Metadata = {
  title: "Dairy Formulation | Feed Formulation",
  description: "Dairy formulation table with the species feed parameters.",
};

export default function DairyFormulationPage() {
  return <SpeciesFormulationPage species={dairy} />;
}
