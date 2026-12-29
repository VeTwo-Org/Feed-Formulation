'use client';

import * as React from 'react';
import { useGSAP } from '@gsap/react';
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { gsap } from 'gsap';
import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

gsap.registerPlugin(useGSAP);

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isDark = resolvedTheme === 'dark';
  const iconRef = React.useRef<HTMLSpanElement>(null);
  const previousModeRef = React.useRef<boolean | null>(null);

  useGSAP(
    () => {
      const icon = iconRef.current;
      if (!icon) return;

      if (previousModeRef.current === null) {
        gsap.set(icon, { autoAlpha: 1, scale: 1, rotation: 0, willChange: 'transform, opacity' });
      } else if (previousModeRef.current !== isDark) {
        gsap.fromTo(
          icon,
          { autoAlpha: 0.45, scale: 0.72, rotation: isDark ? -45 : 45, willChange: 'transform, opacity' },
          {
            autoAlpha: 1,
            scale: 1,
            rotation: 0,
            duration: 0.36,
            ease: 'back.out(1.8)',
            overwrite: true,
          }
        );
      }
      previousModeRef.current = isDark;
    },
    { dependencies: [isDark], scope: iconRef }
  );

  // Render a stable placeholder during SSR to avoid hydration mismatch
  // (server renders the default light theme, client may have a stored preference).
  if (!mounted) {
    return <Button variant="ghost" size="icon-sm" aria-label="Toggle color theme" disabled />;
  }

  const toggleTheme = () => {
    const next =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
  };

  const modeLabel =
    theme === 'system' ? 'system' : theme === 'dark' ? 'dark' : 'light';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={`Theme: ${modeLabel}. Click to change`}
          className="text-muted-foreground hover:text-foreground"
        >
          <span ref={iconRef} className="inline-flex">
            {isDark ? (
              <Sun className="size-4" aria-hidden />
            ) : (
              <Moon className="size-4" aria-hidden />
            )}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {modeLabel === 'dark'
          ? 'Dark mode (click for system)'
          : modeLabel === 'light'
            ? 'Light mode (click for dark)'
            : 'System mode (click for light)'}
      </TooltipContent>
    </Tooltip>
  );
}
