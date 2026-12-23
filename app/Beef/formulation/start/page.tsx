import type { Metadata } from "next";
import { SpeciesFormulationStartPage } from "@/components/SpeciesFormulationStartPage";
import { beef } from "@/lib/species";

export const metadata: Metadata = {
  title: "Start Beef Formulation | Nutrix",
  description: "Create a mock beef feed formulation draft.",
};

export default function BeefFormulationStartRoute() {
  return <SpeciesFormulationStartPage species={beef} />;
}
