import type { Metadata } from 'next';

import { AuthShell } from '@/components/auth/AuthShell';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create account — Nutrix',
  description: 'Create your Nutrix account.',
};

export default function SignupPage() {
  return (
    <AuthShell seed={7} angle={-20} visualSide="left">
      <SignupForm />
    </AuthShell>
  );
}
