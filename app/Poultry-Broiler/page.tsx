import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { poultryBroiler } from "@/lib/species";

export const metadata: Metadata = {
  title: "Poultry — Broiler | Feed Formulation",
  description: poultryBroiler.description,
};

export default function PoultryBroilerPage() {
  return <SpeciesView species={poultryBroiler} />;
}
