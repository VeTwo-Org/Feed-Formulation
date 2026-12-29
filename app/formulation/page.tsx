import type { Metadata } from 'next';

import { FormulationStartPage } from '@/components/FormulationStartPage';

export const metadata: Metadata = {
  title: 'Formulation | Nutrix',
  description: 'Choose a species and open its dedicated formulation studio.',
};

export default function FormulationStartRoute() {
  return <FormulationStartPage />;
}
