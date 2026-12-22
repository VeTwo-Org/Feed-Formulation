import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrolling';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { cn } from '@/lib/utils';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Feed Formulation',
  description: 'Powerfull app that manage and create th animal feed formulation for vet studints',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn('font-sans', inter.variable)} suppressHydrationWarning>
      <body className="antialiased">
        <SmoothScrollProvider>
          <ThemeProvider attribute="class" defaultTheme="light">
            <SiteHeader />
            {children}
            <SiteFooter />
          </ThemeProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
