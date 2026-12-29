import Link from 'next/link';

import { VeTwoLogo } from '@/components/VeTwoLogo';
import { speciesList } from '@/lib/species';

const LINK_CLASS =
  'w-fit text-sm text-primary-foreground/75 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline dark:text-[var(--color-ink-400)] dark:hover:text-[var(--color-ink-50)]';
const HEADING_CLASS = 'editorial-label text-primary-foreground/55 dark:text-[var(--color-ink-500)]';

const FORMULATION_LINKS = [
  { href: '/formulation', label: 'Choose a species' },
  { href: '/formulation/Horse/studio', label: 'Horse formulation studio' },
  { href: '/#approach', label: 'How formulation works' },
  { href: '/#species', label: 'Browse all species' },
];

const LEARN_LINKS = [
  { href: '/learn', label: 'Learning hub' },
  { href: '/learn/ANIMAL_STATUS', label: 'Animal Status' },
  { href: '/learn/NUTRIENT_REQUIREMENTS', label: 'Nutrient Requirements' },
  { href: '/learn/HORSE_DFI', label: 'Horse Daily Feed Intake' },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-primary bg-primary text-primary-foreground dark:border-[#2e2e2e] dark:bg-[#1a1a1a] dark:text-[var(--color-ink-50)]">
      <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 py-12 sm:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_0.85fr_0.9fr] lg:gap-12">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <VeTwoLogo variant="dark" className="size-9 sm:size-10" />
              <span
                aria-hidden
                className="font-display text-2xl leading-none text-primary-foreground/70 dark:text-[var(--color-ink-400)]"
              >
                /
              </span>
              <span className="font-display text-[1.375rem] leading-none font-semibold tracking-[-0.02em] text-primary-foreground sm:text-[1.75rem] lg:text-[2rem] dark:text-[var(--color-ink-50)]">
                Nutrix
              </span>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-primary-foreground/75 dark:text-[var(--color-ink-400)]">
              A field guide to species-specific feed formulation for veterinary students, pairing
              ration priorities with transparent workflow guides, formulas, and data provenance.
            </p>
            <p className="editorial-label mt-6 text-primary-foreground/55 dark:text-[var(--color-ink-500)]">
              Seven species · One formulation method
            </p>
          </div>

          <nav aria-label="Species">
            <h2 className={HEADING_CLASS}>Species</h2>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
              {speciesList.map((species) => (
                <Link key={species.route} href={`/${species.route}`} className={LINK_CLASS}>
                  {species.shortName}
                </Link>
              ))}
            </div>
          </nav>

          <nav aria-label="Formulation">
            <h2 className={HEADING_CLASS}>Formulation</h2>
            <div className="mt-4 flex flex-col gap-3">
              {FORMULATION_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>

          <nav aria-label="Learn">
            <h2 className={HEADING_CLASS}>Learn</h2>
            <div className="mt-4 flex flex-col gap-3">
              {LEARN_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>

        <div className="mt-12 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/60 dark:border-[#2e2e2e] dark:text-[var(--color-ink-500)]">
          <p>© {new Date().getFullYear()} Nutrix.</p>
        </div>
      </div>
    </footer>
  );
}
