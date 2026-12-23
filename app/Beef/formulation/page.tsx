import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { beef } from "@/lib/species";

export const metadata: Metadata = {
  title: "Beef Formulation | Feed Formulation",
  description: "Beef formulation table with the species feed parameters.",
};

export default function BeefFormulationPage() {
  return <SpeciesFormulationPage species={beef} />;
}
