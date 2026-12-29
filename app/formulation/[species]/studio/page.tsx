import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { FormulationStudioPage } from '@/components/FormulationStudioPage';
import { findSpeciesByRoute, speciesList } from '@/lib/species';

export function generateStaticParams() {
  return speciesList.map((species) => ({ species: species.route }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ species: string }>;
}): Promise<Metadata> {
  const { species: speciesParam } = await params;
  const species = findSpeciesByRoute(speciesParam);

  if (!species) {
    return { title: 'Formulation Studio | Nutrix' };
  }

  return {
    title: `${species.name} Formulation Studio | Nutrix`,
    description: `Open the ${species.name} formulation studio with species-specific feed data and inputs.`,
  };
}

export default async function FormulationStudioRoute({
  params,
}: {
  params: Promise<{ species: string }>;
}) {
  const { species: speciesParam } = await params;
  const species = findSpeciesByRoute(speciesParam);

  if (!species) {
    notFound();
  }

  return <FormulationStudioPage species={species} />;
}
