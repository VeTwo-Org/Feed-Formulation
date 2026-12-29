import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * Alert component — shadcn/ui pattern, extended with error and success variants.
 *
 * Variants:
 *   default   — neutral card surface, border-border
 *   info      — primary/ink tint, used for informational notes
 *   warning   — muted/secondary surface, used for content notes and partial gaps
 *   error     — destructive tint, used for validation failures and hard errors
 *   success   — primary/ink tint, used for confirmations
 *
 * All colors resolve from design tokens so both light and dark modes are covered
 * automatically without additional dark: overrides here.
 */
const alertVariants = cva(
  'relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-[2px] border px-4 py-3.5 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current',
  {
    variants: {
      variant: {
        default: 'border-border bg-card text-card-foreground',
        info: 'border-primary/25 bg-primary/[0.06] text-foreground [&>svg]:text-primary dark:border-primary/40 dark:bg-primary/[0.12] [&>svg]:dark:text-[var(--chart-1)]',
        warning: 'border-foreground/25 bg-secondary/70 text-foreground [&>svg]:text-foreground',
        destructive:
          'border-destructive/35 bg-destructive/10 text-destructive dark:bg-destructive/15',

        /**
         * error — signals a hard failure: validation rejection, missing required
         * data, or an operation that could not complete.
         *
         * Uses destructive tokens so it reads consistently alongside form
         * validation and other error states in the UI.
         */
        error:
          'border-destructive/40 bg-destructive/8 text-destructive [&>svg]:text-destructive dark:border-destructive/50 dark:bg-destructive/[0.12]',

        /**
         * success — signals a completed or confirmed state: a workflow that
         * passed validation, a save that succeeded, or a check that cleared.
         *
         * Uses a primary/ink tint rather than a hue-based green, keeping the
         * monochrome design language intact. The tint matches the primary
         * button/ink family; dark mode lifts the border and background opacity
         * slightly for legibility against the darker surface.
         */
        success:
          'border-primary/30 bg-primary/[0.08] text-foreground [&>svg]:text-primary dark:border-primary/40 dark:bg-primary/[0.14] [&>svg]:dark:text-[var(--chart-1)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight', className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'col-start-2 grid justify-items-start gap-1 text-sm opacity-90 [&_p]:leading-relaxed',
        className
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
