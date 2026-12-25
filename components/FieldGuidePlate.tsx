const grains = Array.from({ length: 7 }, (_, index) => {
  const y = 150 + index * 22;
  const width = 20 - index * 0.9;
  return { y, width, index };
});

export function FieldGuidePlate() {
  return (
    <figure className="paper-panel hero-rise-late relative mx-auto w-full max-w-[540px] overflow-hidden p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="editorial-label text-muted-foreground">Plate I</span>
        <span className="editorial-label text-muted-foreground">
          Ration &amp; species atlas
        </span>
      </div>

      <div className="relative mt-4 overflow-hidden border border-border bg-[color-mix(in_oklch,var(--card),var(--background)_35%)]">
        <div className="pointer-events-none absolute inset-3 border border-border/70" />
        <div className="pointer-events-none absolute top-3 left-3 size-4 border-t border-l border-foreground/35" />
        <div className="pointer-events-none absolute top-3 right-3 size-4 border-t border-r border-foreground/35" />
        <div className="pointer-events-none absolute bottom-3 left-3 size-4 border-b border-l border-foreground/35" />
        <div className="pointer-events-none absolute right-3 bottom-3 size-4 border-r border-b border-foreground/35" />

        <svg
          viewBox="0 0 520 500"
          role="img"
          aria-label="Botanical field-guide plate of a wheat stalk, forage leaves, and legume pods enclosed by a ration balance circle."
          className="relative h-auto w-full"
        >
          <defs>
            <pattern
              id="plate-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M32 0H0V32"
                fill="none"
                stroke="var(--foreground)"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <g style={{ color: "var(--foreground)" }}>
            <rect width="520" height="500" fill="url(#plate-grid)" />
            <circle
              cx="260"
              cy="250"
              r="188"
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
            />
            <circle
              cx="260"
              cy="250"
              r="172"
              fill="none"
              stroke="var(--foreground)"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            <circle
              cx="260"
              cy="250"
              r="126"
              fill="var(--primary)"
              fillOpacity="0.055"
              stroke="var(--primary)"
              strokeOpacity="0.3"
              strokeWidth="1"
            />

            <line
              x1="260"
              y1="34"
              x2="260"
              y2="466"
              stroke="var(--foreground)"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
            <line
              x1="44"
              y1="250"
              x2="476"
              y2="250"
              stroke="var(--foreground)"
              strokeOpacity="0.16"
              strokeWidth="1"
            />

            <g
              fill="none"
              stroke="var(--foreground)"
              strokeOpacity="0.45"
              strokeWidth="1"
            >
              <path d="M260 42v10M260 448v10M52 250h10M458 250h10" />
              <path d="M260 70v6M260 424v6M70 250h6M444 250h6" strokeOpacity="0.25" />
            </g>

            <g
              className="editorial-label"
              fill="var(--muted-foreground)"
              fontSize="10"
              letterSpacing="0.14em"
            >
              <text x="260" y="24" textAnchor="middle">
                ENERGY
              </text>
              <text x="484" y="254" textAnchor="end">
                PROTEIN
              </text>
              <text x="260" y="490" textAnchor="middle">
                MINERALS
              </text>
              <text x="36" y="254" textAnchor="start">
                FORAGE
              </text>
            </g>

            <g
              stroke="var(--foreground)"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="2 4"
            >
              <path d="M260 26V52" />
              <path d="M472 250h-20" />
              <path d="M260 460v16" />
              <path d="M48 250h20" />
            </g>

            <g fill="none" stroke="var(--accent)" strokeOpacity="0.55" strokeWidth="1">
              <circle cx="148" cy="112" r="26" fill="var(--accent)" fillOpacity="0.12" />
              <path d="M148 74v-9M148 150v9M110 112h-9M186 112h9M121 85l-6-6M175 139l6 6M175 85l6-6M121 139l-6 6" />
            </g>

            <g>
              <path
                d="M262 442C258 368 254 284 260 208C263 168 266 138 268 110"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M263 436C263 360 259 286 263 210"
                fill="none"
                stroke="var(--foreground)"
                strokeOpacity="0.24"
                strokeWidth="1"
              />

              {grains.map(({ y, width, index }) => (
                <g key={index}>
                  <ellipse
                    cx={246 - index * 0.6}
                    cy={y}
                    rx={width / 2}
                    ry="7.5"
                    transform={`rotate(-32 ${246 - index * 0.6} ${y})`}
                    fill="var(--accent)"
                    fillOpacity="0.14"
                    stroke="var(--accent)"
                    strokeWidth="1.3"
                  />
                  <ellipse
                    cx={272 + index * 0.4}
                    cy={y + 7}
                    rx={width / 2}
                    ry="7.5"
                    transform={`rotate(32 ${272 + index * 0.4} ${y + 7})`}
                    fill="var(--accent)"
                    fillOpacity="0.14"
                    stroke="var(--accent)"
                    strokeWidth="1.3"
                  />
                  <path
                    d={`M${246 - index * 0.6} ${y} l-5 -5 M${272 + index * 0.4} ${y + 7} l5 -5`}
                    stroke="var(--accent)"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                </g>
              ))}

              <path
                d="M260 300C225 285 190 292 162 320C196 328 236 326 260 314"
                fill="var(--primary)"
                fillOpacity="0.12"
                stroke="var(--primary)"
                strokeWidth="1.6"
              />
              <path
                d="M260 338C292 322 326 326 354 350C322 364 286 364 260 350"
                fill="var(--primary)"
                fillOpacity="0.1"
                stroke="var(--primary)"
                strokeWidth="1.6"
              />
              <path
                d="M260 300C225 285 190 292 162 320M260 338C292 322 326 326 354 350"
                fill="none"
                stroke="var(--foreground)"
                strokeOpacity="0.3"
                strokeWidth="1"
              />
            </g>

            <g
              fill="none"
              stroke="var(--primary)"
              strokeOpacity="0.7"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M124 422C120 388 126 354 142 322" />
              <path d="M142 322C118 310 104 290 102 266C122 274 138 292 146 310" fill="var(--primary)" fillOpacity="0.09" />
              <path d="M144 310C152 284 170 268 190 262C184 284 168 304 148 316" fill="var(--primary)" fillOpacity="0.09" />
              <path d="M138 324C118 330 102 346 96 366C114 360 128 348 138 334" fill="var(--primary)" fillOpacity="0.09" />
              <path d="M140 326C164 326 184 338 196 354C176 354 158 346 142 334" fill="var(--primary)" fillOpacity="0.09" />
            </g>

            <g
              fill="none"
              stroke="var(--accent)"
              strokeOpacity="0.75"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M394 424C404 394 402 360 388 332" />
              <path
                d="M388 332C360 322 340 336 332 358C354 370 376 360 388 332Z"
                fill="var(--accent)"
                fillOpacity="0.1"
              />
              <path
                d="M387 345C408 334 426 342 436 360C416 370 398 362 387 345Z"
                fill="var(--accent)"
                fillOpacity="0.1"
              />
              <circle cx="359" cy="350" r="2.2" fill="var(--accent)" stroke="none" />
              <circle cx="370" cy="344" r="2.2" fill="var(--accent)" stroke="none" />
              <circle cx="406" cy="352" r="2.2" fill="var(--accent)" stroke="none" />
              <circle cx="418" cy="348" r="2.2" fill="var(--accent)" stroke="none" />
            </g>

            <g
              fill="var(--primary)"
              fillOpacity="0.35"
              stroke="var(--primary)"
              strokeOpacity="0.55"
              strokeWidth="1"
            >
              <path d="M196 420l7-13 7 13z" />
              <path d="M324 416l6-11 6 11z" />
              <circle cx="252" cy="426" r="2.5" />
              <circle cx="273" cy="431" r="2" />
              <circle cx="286" cy="420" r="1.8" />
            </g>

            <g fill="none" stroke="var(--foreground)" strokeOpacity="0.36" strokeWidth="1">
              <path d="M132 456h256" />
              <path d="M148 460v6M180 460v6M212 460v6M244 460v6M276 460v6M308 460v6M340 460v6M372 460v6" />
            </g>
          </g>
        </svg>
      </div>

      <figcaption className="mt-4 flex items-start gap-3">
        <span className="editorial-label mt-0.5 shrink-0 text-accent">Fig. 1</span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A ration balances forage, energy, protein, and minerals for each
          species. The field guide pairs those priorities with the workflow
          behind the numbers.
        </p>
      </figcaption>
    </figure>
  );
}
