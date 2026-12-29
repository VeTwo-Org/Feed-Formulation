import type { Metadata } from 'next';

import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in — Nutrix',
  description: 'Sign in to your Nutrix account.',
};

export default function LoginPage() {
  return (
    <AuthShell seed={3} angle={25} visualSide="right">
      <LoginForm />
    </AuthShell>
  );
}
