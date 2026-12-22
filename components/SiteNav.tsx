'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home', exact: true },
  { href: '/#species', label: 'Species', exact: false },
  { href: '/#approach', label: 'Approach', exact: false },
  { href: '/learn', label: 'Learn', exact: true },
];

function isCurrent(pathname: string, href: string, exact: boolean) {
  return Boolean(exact && pathname === href);
}

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
        {NAV_LINKS.map((link) => {
          const active = isCurrent(pathname, link.href, link.exact);
          return (
            <Button
              key={link.href}
              asChild
              variant="ghost"
              size="sm"
              aria-current={active ? 'page' : undefined}
            >
              <Link href={link.href}>{link.label}</Link>
            </Button>
          );
        })}
      </nav>

      <Button
        className="md:hidden"
        variant="ghost"
        size="icon"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </Button>

      {open && (
        <div
          id="mobile-navigation"
          className="absolute left-0 right-0 top-full border-b border-border bg-background p-4 shadow-lg md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const active = isCurrent(pathname, link.href, link.exact);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground',
                    active ? 'text-foreground' : 'text-muted-foreground'
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
