import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { beef } from "@/lib/species";

export const metadata: Metadata = {
  title: "Beef | Nutrix",
  description: beef.description,
};

export default function BeefPage() {
  return <SpeciesView species={beef} />;
}
