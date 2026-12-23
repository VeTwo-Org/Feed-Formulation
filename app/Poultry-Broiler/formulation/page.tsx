import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { poultryBroiler } from "@/lib/species";

export const metadata: Metadata = {
  title: "Poultry — Broiler Formulation | Feed Formulation",
  description:
    "Poultry — Broiler formulation table with the species feed parameters.",
};

export default function PoultryBroilerFormulationPage() {
  return <SpeciesFormulationPage species={poultryBroiler} />;
}
