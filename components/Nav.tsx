'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { BookOpen, FlaskConical, Home, Menu, Sprout, X, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

/**
 * Expandable glassmorphic navigation pill.
 *
 * Adapted from the Awwwards-style floating navigation component for use inside
 * the site header. The inline links collapse into a compact "More" button and
 * a token-driven mega-menu reveals below the header with GSAP `power4.inOut`
 * motion. All surfaces, borders, and ink colours consume VeTwo design tokens.
 */

export interface NavLinkItem {
  label: string;
  href: string;
  active?: boolean;
  /** Optional leading icon shown beside the label on large screens. */
  icon?: LucideIcon;
}

export interface NavColumn {
  title: string;
  links: NavLinkItem[];
}

export interface NavProps {
  /** Inline links shown in the collapsed pill. */
  items?: NavLinkItem[];
  /** Link columns revealed in the expanded mega-menu. */
  columns?: NavColumn[];
  /** Label on the collapse/expand control. Defaults to "More". */
  moreLabel?: string;
  /** Called whenever the menu opens (true) or closes (false). */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const DEFAULT_ITEMS: NavLinkItem[] = [
  { label: 'Home', href: '/', active: true, icon: Home },
  { label: 'Species', href: '/#species', icon: Sprout },
  { label: 'Formulation', href: '/formulation', icon: FlaskConical },
  { label: 'Learn', href: '/learn', icon: BookOpen },
];

const DEFAULT_COLUMNS: NavColumn[] = [
  {
    title: 'Species',
    links: [
      { label: 'Horse', href: '/Horse' },
      { label: 'Dairy', href: '/Dairy' },
      { label: 'Beef', href: '/Beef' },
      { label: 'Sheep', href: '/Sheep' },
      { label: 'Goat', href: '/Goat' },
      { label: 'Rabbit', href: '/Rabbit' },
      { label: 'Poultry — Layer', href: '/Poultry-Layer' },
      { label: 'Poultry — Broiler', href: '/Poultry-Broiler' },
    ],
  },
  {
    title: 'Formulation',
    links: [
      { label: 'Choose a species', href: '/formulation' },
      { label: 'Horse formulation studio', href: '/formulation/Horse/studio' },
      { label: 'How formulation works', href: '/#approach' },
      { label: 'Browse all species', href: '/#species' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'Learning hub', href: '/learn' },
      { label: 'Animal Status', href: '/learn/ANIMAL_STATUS' },
      { label: 'Nutrient Requirements', href: '/learn/NUTRIENT_REQUIREMENTS' },
      { label: 'Horse Daily Feed Intake', href: '/learn/HORSE_DFI' },
    ],
  },
];

const COLLAPSED_HEIGHT = 44;
const MENU_HEIGHT = 360;
const EXPANDED_HEIGHT = COLLAPSED_HEIGHT + MENU_HEIGHT;

export function Nav({
  items = DEFAULT_ITEMS,
  columns = DEFAULT_COLUMNS,
  moreLabel = 'More',
  onOpenChange,
  className,
}: NavProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navItemsRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);

  const openRef = useRef(false);
  const animatingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const menuId = useId();

  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  // Establish the collapsed baseline.
  useEffect(() => {
    const nav = navRef.current;
    const panel = panelRef.current;
    const navItems = navItemsRef.current;
    const more = moreRef.current;
    if (!nav || !panel || !navItems || !more) return;

    gsap.set(nav, { height: COLLAPSED_HEIGHT, willChange: 'height' });
    gsap.set(panel, {
      opacity: 0,
      scale: 0.98,
      transformOrigin: 'top center',
      display: 'none',
      willChange: 'transform, opacity',
    });
    gsap.set(navItems, { opacity: 1, display: 'flex', willChange: 'opacity' });
    gsap.set(more, { flexGrow: 0, willChange: 'flex-grow' });

    return () => {
      gsap.killTweensOf([nav, panel, navItems, more]);
    };
  }, []);

  const toggle = useCallback(() => {
    const nav = navRef.current;
    const panel = panelRef.current;
    const navItems = navItemsRef.current;
    const more = moreRef.current;
    if (!nav || !panel || !navItems || !more || animatingRef.current) return;

    animatingRef.current = true;
    const opening = !openRef.current;
    openRef.current = opening;
    setOpen(opening);
    onOpenChangeRef.current?.(opening);

    gsap.killTweensOf([nav, panel, navItems, more]);

    if (opening) {
      gsap.to(nav, {
        height: EXPANDED_HEIGHT,
        duration: 0.55,
        ease: 'power4.inOut',
        onComplete: () => {
          animatingRef.current = false;
        },
      });
      gsap.to(navItems, {
        opacity: 0,
        duration: 0.12,
        onComplete: () => gsap.set(navItems, { display: 'none' }),
      });
      gsap.to(more, {
        flexGrow: 1,
        duration: 0.25,
        ease: 'power4.inOut',
        onComplete: () => setShowClose(true),
      });
      gsap.to(panel, {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        delay: 0.16,
        onStart: () => gsap.set(panel, { display: 'block' }),
      });
    } else {
      gsap.to(nav, {
        height: COLLAPSED_HEIGHT,
        duration: 0.5,
        ease: 'power4.inOut',
        onComplete: () => {
          animatingRef.current = false;
        },
      });
      gsap.to(panel, {
        opacity: 0,
        scale: 0.98,
        duration: 0.16,
        onComplete: () => gsap.set(panel, { display: 'none' }),
      });
      gsap.to(more, {
        flexGrow: 0,
        duration: 0.25,
        ease: 'power4.inOut',
        onComplete: () => setShowClose(false),
      });
      gsap.to(navItems, {
        opacity: 1,
        duration: 0.2,
        delay: 0.25,
        onStart: () => gsap.set(navItems, { display: 'flex' }),
      });
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggle();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        toggle();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, toggle]);

  const handleLinkClick = () => {
    if (openRef.current && !animatingRef.current) toggle();
  };

  return (
    <div ref={rootRef} className={cn('relative h-11 w-full', className)}>
      <nav
        ref={navRef}
        aria-label="Main navigation"
        data-state={open ? 'open' : 'closed'}
        className="absolute top-0 right-0 h-11 w-full overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)] backdrop-blur-xl"
      >
        <div className="flex h-11 items-center gap-1 p-1">
          <div ref={navItemsRef} className="flex min-w-0 flex-1 items-center justify-center gap-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={handleLinkClick}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                    item.active
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null}
                  {item.label}
                </Link>
              );
            })}
          </div>

          <button
            ref={moreRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={menuId}
            className={cn(
              'inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-muted/60 px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              open && 'border-foreground/20 bg-secondary text-foreground'
            )}
          >
            {showClose ? (
              <X className="size-4" aria-hidden />
            ) : (
              <Menu className="size-4" aria-hidden />
            )}
            <span>{showClose ? 'Close' : moreLabel}</span>
          </button>
        </div>

        <div ref={panelRef} id={menuId} className="hidden h-[360px] px-1.5 pb-1.5">
          <div className="grid h-full grid-cols-3 rounded-lg border border-border bg-muted/70 p-4">
            {columns.map((column, columnIndex) => (
              <div
                key={`${columnIndex}-${column.title}`}
                className={cn(
                  'flex min-w-0 flex-col',
                  columnIndex > 0 && 'border-l border-dashed border-border pl-4'
                )}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="size-1 shrink-0 rounded-full bg-foreground" aria-hidden />
                  <p className="editorial-label text-[10px] text-muted-foreground">
                    {column.title}
                  </p>
                </div>
                <div className="flex flex-col gap-0.5">
                  {column.links.map((link) => (
                    <Link
                      key={`${link.href}-${link.label}`}
                      href={link.href}
                      aria-current={link.active ? 'page' : undefined}
                      onClick={handleLinkClick}
                      className={cn(
                        'rounded-[2px] px-2 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                        link.active
                          ? 'bg-background font-medium text-foreground'
                          : 'text-muted-foreground hover:bg-background hover:text-foreground'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}

export const AwwwardsNav = Nav;

export default Nav;
