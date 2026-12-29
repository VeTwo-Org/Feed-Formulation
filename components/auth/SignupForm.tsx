'use client';

/*
 * SignupForm
 *
 * OAuth-only signup block: heading + sub-copy, terms agreement checkbox,
 * OAuth provider buttons (disabled until terms are accepted), and a sign-in
 * nudge. No email/password fields are rendered.
 */

import { useState } from 'react';
import Link from 'next/link';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { cn } from '@/lib/utils';

export function SignupForm({ className }: { className?: string }) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Heading */}
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.025em]">
          Create an account
        </h1>
        <p className="text-sm text-muted-foreground">
          Start exploring species-specific formulation
        </p>
      </div>

      {/* OAuth providers are the only signup method. */}
      <OAuthButtons disabled={!agreed} />

      {/* Terms */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/40 p-3.5 transition-colors hover:border-foreground/20 focus-within:border-foreground/30">
        <Checkbox
          id="terms"
          checked={agreed}
          onCheckedChange={(v) => setAgreed(v === true)}
          aria-required="true"
          className="mt-0.5"
        />
        <Label
          htmlFor="terms"
          className="block cursor-pointer text-sm font-normal leading-relaxed text-muted-foreground"
        >
          I agree to the{' '}
          <Link
            href="/terms"
            className="font-medium text-foreground underline decoration-foreground/35 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link
            href="/privacy"
            className="font-medium text-foreground underline decoration-foreground/35 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Privacy Policy
          </Link>
        </Label>
      </div>

      {!agreed && (
        <p className="text-center text-xs text-muted-foreground" role="status">
          Agree to the Terms of Service and Privacy Policy to continue.
        </p>
      )}

      {/* Sign-in link */}
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
