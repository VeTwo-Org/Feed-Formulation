import type { Metadata } from 'next';

import { SpeciesView } from '@/components/SpeciesView';
import { poultryLayer } from '@/lib/species';

export const metadata: Metadata = {
  title: 'Poultry — Layer | Feed Formulation',
  description: poultryLayer.description,
};

export default function PoultryLayerPage() {
  return <SpeciesView species={poultryLayer} />;
}
