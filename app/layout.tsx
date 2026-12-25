import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "@/styles/globals.css";
import designTokens from "@/tokens/design-tokens.json";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrolling";
import { PageTransition } from "@/components/PageTransition";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nutrix",
  applicationName: "Nutrix",
  description:
    "Species-specific feed formulation references and transparent workflow guides for veterinary students.",
};

export const viewport: Viewport = {
  themeColor: designTokens.colorLight.background,
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        instrument.variable,
        fraunces.variable,
        plexMono.variable,
        "font-sans"
      )}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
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
                <SiteHeader />
                <main id="main-content" className="min-h-[60vh]">
                  {children}
                </main>
                <SiteFooter />
              </PageTransition>
            </SmoothScrollProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
