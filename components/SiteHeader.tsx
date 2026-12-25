"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { BookOpen, Home, Leaf, Menu, Sprout, Wheat } from "lucide-react";

import { Nav, type NavColumn, type NavLinkItem } from "@/components/Nav";
import { ThemeToggler } from "@/components/grootstudio/theme-toggler";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { RulerScrollProgress } from "@/components/ruler-scroll-progress";
import { speciesList } from "@/lib/species";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname();
  const { setTheme } = useTheme();

  const isSpeciesPage = speciesList.some(
    (species) => pathname === `/${species.route}`
  );

  const navItems: NavLinkItem[] = [
    { href: "/", label: "Home", active: pathname === "/" },
    { href: "/#species", label: "Species", active: isSpeciesPage },
    { href: "/#approach", label: "Approach" },
    {
      href: "/learn",
      label: "Learning hub",
      active: pathname.startsWith("/learn"),
    },
  ];

  const navColumns: NavColumn[] = [
    {
      title: "Horse & cattle",
      links: speciesList
        .filter((species) =>
          ["Horse", "Dairy", "Beef"].includes(species.route)
        )
        .map((species) => ({
          label: species.name,
          href: `/${species.route}`,
          active: pathname === `/${species.route}`,
        })),
    },
    {
      title: "Small stock",
      links: speciesList
        .filter(
          (species) => !["Horse", "Dairy", "Beef"].includes(species.route)
        )
        .map((species) => ({
          label: species.name,
          href: `/${species.route}`,
          active: pathname === `/${species.route}`,
        })),
    },
    {
      title: "Workflow guides",
      links: [
        {
          label: "Animal Status",
          href: "/learn/ANIMAL_STATUS",
          active: pathname === "/learn/ANIMAL_STATUS",
        },
        {
          label: "Nutrient Requirements",
          href: "/learn/NUTRIENT_REQUIREMENTS",
          active: pathname === "/learn/NUTRIENT_REQUIREMENTS",
        },
        {
          label: "Horse Daily Feed Intake",
          href: "/learn/HORSE_DFI",
          active: pathname === "/learn/HORSE_DFI",
        },
      ],
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4"
        >
          <span className="flex size-9 items-center justify-center border border-primary/25 bg-primary text-primary-foreground">
            <Leaf className="size-[18px]" aria-hidden />
          </span>
          <span className="flex flex-col leading-none">
            <span className="flex items-baseline gap-2 font-display text-[1.0625rem] tracking-[-0.015em]">
              <span className="font-medium text-muted-foreground">VeTwo</span>
              <span className="text-muted-foreground/60" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-foreground">Nutrix</span>
            </span>
            <span className="editorial-label mt-1.5 text-[9px] whitespace-nowrap text-muted-foreground">
              Animal nutrition workspace
            </span>
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <Nav
            items={navItems}
            columns={navColumns}
            moreLabel="More"
            className="max-w-[620px]"
          />
        </div>

        <div className="flex items-center gap-1.5">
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
                <SheetTitle className="flex items-center gap-2.5 font-display text-xl font-semibold">
                  <span className="flex size-8 items-center justify-center bg-primary text-primary-foreground">
                    <Leaf className="size-4" aria-hidden />
                  </span>
                  <span className="flex items-baseline gap-2">
                    <span className="font-medium text-muted-foreground">
                      VeTwo
                    </span>
                    <span className="text-muted-foreground/60" aria-hidden="true">
                      /
                    </span>
                    <span>Nutrix</span>
                  </span>
                </SheetTitle>
                <SheetDescription className="text-sm leading-relaxed">
                  Species references and formulation learning guides.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-1 px-4">
                <p className="editorial-label px-2 py-1 text-muted-foreground">
                  Explore
                </p>
                <SheetClose asChild>
                  <Button
                    asChild
                    variant="ghost"
                    className="w-full justify-start gap-2.5"
                  >
                    <Link href="/" onClick={() => setMobileOpen(false)}>
                      <Home className="size-4" aria-hidden />
                      Home
                    </Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button
                    asChild
                    variant="ghost"
                    className="w-full justify-start gap-2.5"
                  >
                    <Link href="/#species" onClick={() => setMobileOpen(false)}>
                      <Sprout className="size-4" aria-hidden />
                      Browse species
                    </Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button
                    asChild
                    variant="ghost"
                    className="w-full justify-start gap-2.5"
                  >
                    <Link
                      href="/#approach"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Wheat className="size-4" aria-hidden />
                      Approach
                    </Link>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button
                    asChild
                    variant="outline"
                    className="mt-2 w-full justify-start gap-2.5"
                  >
                    <Link href="/learn" onClick={() => setMobileOpen(false)}>
                      <BookOpen className="size-4" aria-hidden />
                      Learning hub
                    </Link>
                  </Button>
                </SheetClose>
              </div>

              <div className="px-5">
                <Separator />
              </div>

              <div className="px-4 pb-6">
                <p className="editorial-label px-2 py-2 text-muted-foreground">
                  Species index
                </p>
                <div className="flex flex-col gap-0.5">
                  {speciesList.map((species) => {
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
                              <span className="text-sm font-medium">
                                {species.name}
                              </span>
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
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <RulerScrollProgress />
    </header>
  );
}
