'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { speciesList } from '@/lib/species';

const AUTH_ROUTES = new Set(['/login', '/signup']);

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.has(pathname);
  const normalizedPathname = pathname.toLowerCase();
  const isFormulationStudio = speciesList.some(
    (species) => normalizedPathname === `/formulation/${species.route.toLowerCase()}/studio`
  );

  if (isFormulationStudio) {
    return <>{children}</>;
  }

  if (isAuthRoute) {
    return (
      <main id="main-content" className="h-svh overflow-hidden">
        {children}
      </main>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
