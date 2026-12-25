import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { dairy } from "@/lib/species";

export const metadata: Metadata = {
  title: "Dairy | Nutrix",
  description: dairy.description,
};

export default function DairyPage() {
  return <SpeciesView species={dairy} />;
}
