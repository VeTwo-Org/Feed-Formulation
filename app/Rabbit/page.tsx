import type { Metadata } from "next";

import { SpeciesView } from "@/components/SpeciesView";
import { rabbit } from "@/lib/species";

export const metadata: Metadata = {
  title: "Rabbit | Feed Formulation",
  description: rabbit.description,
};

export default function RabbitPage() {
  return <SpeciesView species={rabbit} />;
}
