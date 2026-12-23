import type { Metadata } from "next";

import { SpeciesFormulationPage } from "@/components/SpeciesFormulationPage";
import { poultryLayer } from "@/lib/species";

export const metadata: Metadata = {
  title: "Poultry — Layer Formulation | Feed Formulation",
  description:
    "Poultry — Layer formulation table with the species feed parameters.",
};

export default function PoultryLayerFormulationPage() {
  return <SpeciesFormulationPage species={poultryLayer} />;
}
