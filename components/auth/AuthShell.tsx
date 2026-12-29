/*
 * AuthShell
 *
 * Shared shell for the login and signup pages. Renders a login-04 style card:
 * below `lg` the Threads animation fills the screen behind a centered floating
 * card; at `lg` and above the card shows the form on the left and Threads on
 * the right column (the image placeholder from login-04), replacing the
 * previous two-column aside/main split.
 *
 * Responsive rules follow Modern Web Guidance:
 *  - dynamic viewport units (dvh/dvw) instead of vh/vw so mobile browser UI
 *    (address bars) doesn't break the layout;
 *  - no 100vw for full-width (uses w-full / 100% to avoid scrollbar overflow);
 *  - intrinsic sizing (min/max-content, fit-content) before fixed dimensions.
 */
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { VeTwoLogo } from '@/components/VeTwoLogo';
import { Button } from '@/components/ui/button';
import { ThreadsPanel } from '@/components/auth/ThreadsPanel';
import { cn } from '@/lib/utils';

export interface AuthShellProps {
  children: React.ReactNode;
  /** Side of the visual panel where the watermark sits. */
  visualSide?: 'left' | 'right';
  seed?: number;
  angle?: number;
}

export function AuthShell({
  children,
  visualSide = 'right',
  seed = 3,
  angle = 25,
}: AuthShellProps) {
  return (
    <div className="relative min-h-svh min-h-dvh w-full overflow-hidden">
      {/* ── Mobile/medium Threads background behind the floating card ────── */}
      <div className="absolute inset-0 lg:hidden overflow-hidden z-0">
        <ThreadsPanel seed={seed} angle={angle} />
      </div>

      {/* ── Card (login-04 structure) ────────────────────────────────────── */}
      {/* Below lg: centered floating card. At lg+: grid with form left, Threads right. */}
      <div
        className={cn(
          'relative z-10 mx-auto w-full max-w-sm',
          // Desktop: card fills viewport height, removes card surface styling.
          'lg:min-h-svh lg:min-h-dvh lg:h-svh lg:h-dvh lg:max-w-3xl',
          // Mobile floating card surface.
          'min-h-svh min-h-dvh rounded-md border border-border bg-background/95 p-6 shadow-sm backdrop-blur-md',
          'sm:max-w-sm sm:p-8',
          // Desktop: no card surface, no padding (grid handles it).
          'lg:rounded-none lg:border-none lg:bg-transparent lg:shadow-none lg:backdrop-blur-none lg:p-0 lg:mx-0 lg:pb-0'
        )}
      >
        <div className={cn('grid w-full gap-6 p-6', 'lg:h-full lg:p-0 lg:grid-cols-2 lg:gap-0')}>
          {/* Left column: chrome header + form children */}
          <div
            className={cn(
              'flex min-h-0 flex-col gap-4 lg:min-w-0 lg:p-6 lg:pb-8',
              visualSide === 'left' ? 'lg:order-2' : 'lg:order-1'
            )}
          >
            {/* Logo / wordmark + home action */}
            <div className="flex items-center justify-between gap-4">
              <Link
                href="/"
                className="group flex items-center gap-2.5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                aria-label="Nutrix — back to home"
              >
                <VeTwoLogo className="size-7" />
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden
                  className="h-5 w-auto shrink-0 text-foreground/25"
                >
                  <path
                    fill="currentColor"
                    d="m4.02 15.4.3-.7 6-14 .29-.68 1.37.59-.3.69-5.99 14-.3 .68z"
                  />
                </svg>
                <span className="font-display text-[1.25rem] font-semibold tracking-[-0.025em]">
                  Nutrix
                </span>
              </Link>
              <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full">
                <Link href="/">
                  <ArrowLeft className="size-4" aria-hidden />
                  Back to home
                </Link>
              </Button>
            </div>

            {/* Form centred vertically on mobile, top-aligned in grid at lg+ */}
            <div className={cn('flex-1 w-full', 'lg:flex lg:flex-col lg:justify-between')}>
              <div className="w-full max-w-xs lg:max-w-none">{children}</div>
            </div>
          </div>

          {/* Right column: Threads replaces the login-04 image placeholder (desktop only) */}
          <div
            className={cn(
              'hidden lg:block relative min-h-[50vh] min-h-[50dvh] overflow-hidden bg-primary dark:bg-zinc-900',
              visualSide === 'left' ? 'lg:order-1' : 'lg:order-2'
            )}
          >
            <ThreadsPanel seed={seed} angle={angle} />
            {/* VeTwo watermark blended into the visual panel background. */}
            <div
              aria-hidden="true"
              data-auth-watermark=""
              className={cn(
                'pointer-events-none absolute top-7 z-10 select-none opacity-20 mix-blend-screen',
                visualSide === 'left' ? 'left-8' : 'right-8'
              )}
            >
              <VeTwoLogo variant="dark" alt="" className="size-14" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
