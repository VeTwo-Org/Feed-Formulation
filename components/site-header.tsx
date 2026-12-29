'use client';

import { useTheme } from 'next-themes';

import { ThemeToggler } from '@/components/grootstudio/theme-toggler';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

export function SiteHeader({ title = 'Formulation studio' }: { title?: string }) {
  const { setTheme } = useTheme();

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <p className="text-base font-medium">{title}</p>
        <ThemeToggler onThemeChange={setTheme} className="ml-auto" />
      </div>
    </header>
  );
}
