'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { BookOpen, FlaskConical, Home, Menu, Sprout, TableProperties, Wheat } from 'lucide-react';

import { Nav, type NavColumn, type NavLinkItem } from '@/components/Nav';
import { VeTwoLogo } from '@/components/VeTwoLogo';
import { ThemeToggler } from '@/components/grootstudio/theme-toggler';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { RulerScrollProgress } from '@/components/ruler-scroll-progress';
import { speciesList } from '@/lib/species';

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname();
  const { setTheme } = useTheme();

  const isSpeciesPage = speciesList.some((species) => pathname === `/${species.route}`);
  const isFormulationPage = pathname === '/formulation' || pathname.startsWith('/formulation/');

  const navItems: NavLinkItem[] = [
    { href: '/', label: 'Home', active: pathname === '/', icon: Home },
    {
      href: '/#species',
      label: 'Species',
      active: isSpeciesPage,
      icon: Sprout,
    },
    {
      href: '/formulation',
      label: 'Formulation',
      active: isFormulationPage,
      icon: FlaskConical,
    },
    {
      href: '/learn',
      label: 'Learn',
      active: pathname.startsWith('/learn'),
      icon: BookOpen,
    },
  ];

  const navColumns: NavColumn[] = [
    {
      title: 'Species',
      links: speciesList.map((species) => ({
        label: species.name,
        href: `/${species.route}`,
        active: pathname === `/${species.route}`,
      })),
    },
    {
      title: 'Formulation',
      links: [
        {
          label: 'Choose a species',
          href: '/formulation',
          active: pathname === '/formulation',
        },
        {
          label: 'Horse formulation studio',
          href: '/formulation/Horse/studio',
          active: pathname === '/formulation/Horse/studio',
        },
        { label: 'How formulation works', href: '/#approach' },
        { label: 'Browse all species', href: '/#species' },
      ],
    },
    {
      title: 'Learn',
      links: [
        {
          label: 'Learning hub',
          href: '/learn',
          active: pathname === '/learn',
        },
        {
          label: 'Animal Status',
          href: '/learn/ANIMAL_STATUS',
          active: pathname === '/learn/ANIMAL_STATUS',
        },
        {
          label: 'Nutrient Requirements',
          href: '/learn/NUTRIENT_REQUIREMENTS',
          active: pathname === '/learn/NUTRIENT_REQUIREMENTS',
        },
        {
          label: 'Horse Daily Feed Intake',
          href: '/learn/HORSE_DFI',
          active: pathname === '/learn/HORSE_DFI',
        },
      ],
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[var(--content-max-width)] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          aria-label="Nutrix — Home"
          className="group flex flex-col rounded-[2px] leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4"
        >
          <span className="flex items-center gap-2.5">
            <VeTwoLogo className="size-6 transition-transform duration-200 group-hover:-rotate-6" />
            <svg
              viewBox="0 0 16 16"
              aria-hidden
              focusable="false"
              className="h-5 w-auto shrink-0 text-foreground/25"
            >
              <path
                fill="currentColor"
                d="m4.02 15.4.3-.7 6-14 .29-.68 1.37.59-.3.69-5.99 14-.3.68z"
              />
            </svg>
            <span className="font-display text-[1.375rem] font-semibold tracking-[-0.025em] text-foreground">
              Nutrix
            </span>
          </span>
          <span className="editorial-label mt-1.5 text-[9px] whitespace-nowrap text-muted-foreground">
            Animal nutrition workspace
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <Nav items={navItems} columns={navColumns} moreLabel="More" className="max-w-[620px]" />
        </div>

        <div className="flex items-center gap-1.5">
          <ButtonGroup className="hidden sm:flex">
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="rounded-full">
              <Link href="/signup">Sign up</Link>
            </Button>
          </ButtonGroup>
          <ThemeToggler onThemeChange={setTheme} />

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="size-4" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto p-0">
              <SheetHeader className="border-b border-border">
                <SheetTitle className="flex items-center gap-2.5">
                  <VeTwoLogo className="size-6" />
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden
                    focusable="false"
                    className="h-5 w-auto shrink-0 text-foreground/25"
                  >
                    <path fill="currentColor" d="m4.02 15.4.3-.7 6-14 .29-.68 1.37.59-.3.68z" />
                  </svg>
                  <span className="font-display text-[1.375rem] font-semibold tracking-[-0.025em]">
                    Nutrix
                  </span>
                </SheetTitle>
                <SheetDescription className="text-sm leading-relaxed">
                  Species references, formulation workspaces, and learning guides.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-4 px-4 py-4">
                <div className="flex flex-col gap-1">
                  <p className="editorial-label px-2 py-1 text-muted-foreground">Explore</p>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link href="/" onClick={() => setMobileOpen(false)}>
                        <Home className="size-4" aria-hidden />
                        Home
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link href="/#species" onClick={() => setMobileOpen(false)}>
                        <Sprout className="size-4" aria-hidden />
                        Species
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link href="/#approach" onClick={() => setMobileOpen(false)}>
                        <Wheat className="size-4" aria-hidden />
                        How formulation works
                      </Link>
                    </Button>
                  </SheetClose>
                </div>

                <div className="flex flex-col gap-1">
                  <p className="editorial-label px-2 py-1 text-muted-foreground">Formulation</p>
                  <SheetClose asChild>
                    <Button asChild variant="outline" className="w-full justify-start gap-2.5">
                      <Link href="/formulation" onClick={() => setMobileOpen(false)}>
                        <FlaskConical className="size-4" aria-hidden />
                        Choose a species
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link href="/formulation/Horse/studio" onClick={() => setMobileOpen(false)}>
                        <TableProperties className="size-4" aria-hidden />
                        Horse formulation studio
                      </Link>
                    </Button>
                  </SheetClose>
                </div>

                <div className="flex flex-col gap-1">
                  <p className="editorial-label px-2 py-1 text-muted-foreground">Learn</p>
                  <SheetClose asChild>
                    <Button asChild variant="outline" className="w-full justify-start gap-2.5">
                      <Link href="/learn" onClick={() => setMobileOpen(false)}>
                        <BookOpen className="size-4" aria-hidden />
                        Learning hub
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link href="/learn/ANIMAL_STATUS" onClick={() => setMobileOpen(false)}>
                        Animal Status
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link
                        href="/learn/NUTRIENT_REQUIREMENTS"
                        onClick={() => setMobileOpen(false)}
                      >
                        Nutrient Requirements
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild variant="ghost" className="w-full justify-start gap-2.5">
                      <Link href="/learn/HORSE_DFI" onClick={() => setMobileOpen(false)}>
                        Horse Daily Feed Intake
                      </Link>
                    </Button>
                  </SheetClose>
                </div>

                <ButtonGroup orientation="vertical" className="w-full">
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full justify-start gap-2.5 rounded-full"
                    >
                      <Link href="/login" onClick={() => setMobileOpen(false)}>
                        Sign in
                      </Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full justify-start gap-2.5 rounded-full"
                    >
                      <Link href="/signup" onClick={() => setMobileOpen(false)}>
                        Sign up
                      </Link>
                    </Button>
                  </SheetClose>
                </ButtonGroup>
              </div>

              <div className="px-5">
                <Separator />
              </div>

              <div className="px-4 pb-6">
                <p className="editorial-label px-2 py-2 text-muted-foreground">Species index</p>
                {/* Species grouped by category — mirrors the SpeciesExplorer tabs */}
                {[
                  {
                    label: 'Horse & rabbit',
                    routes: ['Horse', 'Rabbit'],
                  },
                  {
                    label: 'Cattle',
                    routes: ['Dairy', 'Beef'],
                  },
                  {
                    label: 'Sheep & goat',
                    routes: ['Sheep', 'Goat'],
                  },
                  {
                    label: 'Poultry',
                    routes: ['Poultry-Layer', 'Poultry-Broiler'],
                  },
                ].map((group) => {
                  const groupSpecies = speciesList.filter((s) => group.routes.includes(s.route));
                  return (
                    <div key={group.label} className="mt-4 first:mt-0">
                      <p className="editorial-label px-3 py-1 text-[9px] text-muted-foreground/60">
                        {group.label}
                      </p>
                      <div className="flex flex-col gap-0.5">
                        {groupSpecies.map((species) => {
                          const Icon = species.icon;
                          return (
                            <SheetClose asChild key={species.route}>
                              <Button
                                asChild
                                variant="ghost"
                                className="h-auto w-full justify-start gap-3 px-3 py-2"
                              >
                                <Link
                                  href={`/${species.route}`}
                                  onClick={() => setMobileOpen(false)}
                                >
                                  <span className="flex size-8 shrink-0 items-center justify-center border border-border bg-secondary/60 text-muted-foreground">
                                    <Icon className="size-4" aria-hidden />
                                  </span>
                                  <span className="flex flex-col items-start gap-0.5 text-left">
                                    <span className="text-sm font-medium">{species.name}</span>
                                    <span className="text-xs font-normal text-muted-foreground">
                                      {species.category}
                                    </span>
                                  </span>
                                </Link>
                              </Button>
                            </SheetClose>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <RulerScrollProgress />
    </header>
  );
}
