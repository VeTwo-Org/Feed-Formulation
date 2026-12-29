import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@/styles/globals.css';
import designTokens from '@/tokens/design-tokens.json';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrolling';
import { PageTransition } from '@/components/PageTransition';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SiteChrome } from '@/components/SiteChrome';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nutrix',
  applicationName: 'Nutrix',
  description:
    'Species-specific feed formulation references and transparent workflow guides for veterinary students.',
};

export const viewport: Viewport = {
  themeColor: designTokens.colorLight.background,
  colorScheme: 'light dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(geist.variable, geistMono.variable, 'font-sans')}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={true}
          disableTransitionOnChange
        >
          <TooltipProvider>
            <SmoothScrollProvider>
              <PageTransition>
                <a
                  href="#main-content"
                  className="sr-only z-[100] rounded-sm bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
                >
                  Skip to content
                </a>
                <SiteChrome>{children}</SiteChrome>
              </PageTransition>
            </SmoothScrollProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
