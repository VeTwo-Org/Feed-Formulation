/*
 * FieldGuidePlate
 *
 * The botanical ration-balance illustration. The SVG is served as a static
 * file from public/images/field-guide-plate.svg so the browser can cache it
 * independently of the page JS bundle. The frame, corner marks, and figcaption
 * remain in JSX to consume live design tokens (border, background, text).
 *
 * Note: the SVG uses currentColor throughout, so it adapts to the surrounding
 * text color automatically in both light and dark mode.
 */
export function FieldGuidePlate() {
  return (
    <figure className="paper-panel hero-rise-late relative mx-auto w-full max-w-[540px] overflow-hidden p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="editorial-label text-muted-foreground">Plate I</span>
        <span className="editorial-label text-muted-foreground">Ration balance diagram</span>
      </div>

      <div className="relative mt-4 overflow-hidden border border-border bg-[color-mix(in_oklch,var(--card),var(--background)_35%)]">
        {/* Corner registration marks */}
        <div className="pointer-events-none absolute inset-3 border border-border/70" />
        <div className="pointer-events-none absolute top-3 left-3 size-4 border-t border-l border-foreground/35" />
        <div className="pointer-events-none absolute top-3 right-3 size-4 border-t border-r border-foreground/35" />
        <div className="pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-foreground/35" />
        <div className="pointer-events-none absolute right-3 bottom-3 size-4 border-r border-b border-foreground/35" />

        {/*
          SVG loaded as an <img> so the browser caches it separately from the
          JS bundle. role="img" and aria-label are on the SVG file itself; the
          <img> alt mirrors them for assistive technology that reads <img> alt.
        */}
        <img
          src="/images/field-guide-plate.svg"
          alt="Botanical field-guide plate: a wheat stalk, forage leaves, and legume pods enclosed by a ration balance circle with Energy, Protein, Minerals, and Forage axis labels."
          className="relative h-auto w-full"
          loading="eager"
          decoding="async"
          style={{ color: 'var(--foreground)' }}
        />
      </div>

      <figcaption className="mt-4 flex items-start gap-3">
        <span className="editorial-label mt-0.5 shrink-0 text-accent">Fig. 1</span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A ration balances forage, energy, protein, and minerals for each species. The field guide
          pairs those priorities with the workflow behind the numbers.
        </p>
      </figcaption>
    </figure>
  );
}
