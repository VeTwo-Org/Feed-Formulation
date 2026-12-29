/*
 * LoginForm
 *
 * OAuth-only sign-in block: heading + sub-copy, OAuth provider buttons, and a
 * sign-up nudge. No email/password fields are rendered.
 */

import Link from 'next/link';

import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { cn } from '@/lib/utils';

export function LoginForm({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Heading */}
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.025em]">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to your Nutrix account</p>
      </div>

      {/* OAuth providers are the only sign-in method. */}
      <OAuthButtons />

      {/* Sign-up link */}
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
