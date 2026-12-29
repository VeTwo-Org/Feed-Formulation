'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

import { speciesList } from '@/lib/species';

const AUTOPLAY_MS = 5200;

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const total = speciesList.length;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, total]);

  const previous = (active - 1 + total) % total;
  const next = (active + 1) % total;
  const previousTwo = (active - 2 + total) % total;
  const nextTwo = (active + 2) % total;
  const current = speciesList[active];

  const floatingPrints = [
    {
      species: speciesList[previous],
      className: 'hero-float hero-float-1 left-0 top-0 z-20 w-16 rotate-[-7deg] sm:w-24',
    },
    {
      species: speciesList[next],
      className: 'hero-float hero-float-2 right-0 top-2 z-20 w-20 rotate-[5deg] sm:w-28',
    },
    {
      species: speciesList[previousTwo],
      className:
        'hero-float hero-float-3 left-0 top-[46%] hidden w-16 rotate-[4deg] sm:block sm:w-20',
    },
    {
      species: speciesList[nextTwo],
      className:
        'hero-float hero-float-4 right-0 top-[50%] hidden w-16 rotate-[-5deg] sm:block sm:w-20',
    },
  ];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Species reference gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="paper-panel hero-rise-late relative w-full overflow-hidden p-4 sm:p-5"
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="editorial-label text-muted-foreground">Plate I · Species atlas</span>
        <span className="editorial-label tabular-nums text-muted-foreground">
          {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>

      <div className="relative mt-5 px-1 pt-2 pb-1">
        {/* Floating neighbour prints in the air around the active specimen */}
        {floatingPrints.map((item, index) => (
          <div
            key={`${item.species.route}-${index}`}
            className={`pointer-events-none absolute border border-border bg-card p-1 shadow-[var(--shadow-elevated)] ${item.className}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
              <Image
                src={item.species.image.src}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>
          </div>
        ))}

        <div className="relative z-10 mx-4 aspect-[4/3] overflow-hidden border border-border bg-card sm:mx-7">
          {speciesList.map((species, index) => (
            <div
              key={species.route}
              aria-hidden={index !== active}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                index === active ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src={species.image.src}
                alt={index === active ? species.image.alt : ''}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
                priority={index === 0}
              />
            </div>
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <div className="pointer-events-none absolute inset-3 border border-white/25" />
          <div className="pointer-events-none absolute top-3 left-3 size-3.5 border-t border-l border-white/80" />
          <div className="pointer-events-none absolute top-3 right-3 size-3.5 border-t border-r border-white/80" />
          <div className="pointer-events-none absolute bottom-3 left-3 size-3.5 border-b border-l border-white/80" />
          <div className="pointer-events-none absolute right-3 bottom-3 size-3.5 border-r border-b border-white/80" />

          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="editorial-label text-white/75">{current.category}</p>
              <p className="mt-1 truncate font-display text-2xl leading-tight font-semibold tracking-[-0.02em] text-white">
                {current.name}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActive(previous)}
                aria-label="Previous species"
                className="flex size-9 items-center justify-center border border-white/40 bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setActive(next)}
                aria-label="Next species"
                className="flex size-9 items-center justify-center border border-white/40 bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filmstrip of all species images */}
      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {speciesList.map((species, index) => (
          <button
            key={species.route}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Show ${species.name}`}
            aria-pressed={index === active}
            className={`group relative aspect-[4/3] overflow-hidden border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              index === active ? 'border-foreground' : 'border-border opacity-60 hover:opacity-100'
            }`}
          >
            <Image src={species.image.src} alt="" fill sizes="80px" className="object-cover" />
            {index === active && (
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-foreground"
                aria-hidden
              />
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
        <p className="text-sm leading-relaxed text-muted-foreground">{current.summary}</p>
        <Link
          href={`/${current.route}`}
          className="link-underline inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground"
        >
          Open {current.shortName}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
