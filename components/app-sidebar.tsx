'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { NavMain } from '@/components/nav-main';
import { NavSecondary } from '@/components/nav-secondary';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { BookOpenIcon, CircleUserRoundIcon, FlaskConicalIcon, TreesIcon } from 'lucide-react';
import { speciesList } from '@/lib/species';

const ACTIVE_NAV_CLASS =
  'relative rounded-md data-[active=true]:before:absolute data-[active=true]:before:inset-y-1.5 data-[active=true]:before:left-0 data-[active=true]:before:w-0.5 data-[active=true]:before:bg-foreground data-[active=true]:before:content-[""]';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  const navMain = React.useMemo(() => {
    const items: {
      title: string;
      url: string;
      icon: React.ReactNode;
      isActive: boolean;
      className: string;
    }[] = [
      {
        title: 'All studios',
        url: '/formulation',
        icon: <FlaskConicalIcon className="size-4" aria-hidden />,
        isActive: pathname === '/formulation',
        className: ACTIVE_NAV_CLASS,
      },
    ];

    for (const species of speciesList) {
      const Icon = species.icon;
      items.push({
        title: species.name,
        url: `/formulation/${species.route}/studio`,
        icon: <Icon className="size-4" aria-hidden />,
        isActive: pathname === `/formulation/${species.route}/studio`,
        className: ACTIVE_NAV_CLASS,
      });
    }

    return items;
  }, [pathname]);

  const navSecondary = [
    {
      title: 'Species references',
      url: '/#species',
      icon: <TreesIcon className="size-4" aria-hidden />,
    },
    {
      title: 'Learning hub',
      url: '/learn',
      icon: <BookOpenIcon className="size-4" aria-hidden />,
    },
  ];

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader className="px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/formulation">
                <FlaskConicalIcon className="size-5" aria-hidden />
                <span className="text-base font-semibold">Nutrix Studio</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} label="Studio index" />
        <SidebarSeparator className="my-2" />
        <NavSecondary items={navSecondary} label="References" className="mt-auto" />
      </SidebarContent>
      <SidebarFooter className="px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/login">
                <CircleUserRoundIcon className="size-4" aria-hidden />
                <span>Sign in</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
