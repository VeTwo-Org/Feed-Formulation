'use client';

import React, { useState } from 'react';
import { motion, LayoutGroup, AnimatePresence, type Transition } from 'motion/react';
import { List, LayoutGrid, Layers, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CollectionItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  /** Rendered icon node (component functions cannot cross the server/client boundary). */
  icon: React.ReactNode;
  /** Optional replacement for the selection checkbox, e.g. a navigation action. */
  action?: React.ReactNode;
}

export type ViewMode = 'list' | 'card' | 'pack';

// ─── Constants (hoisted – zero per-render cost) ──────────────────────────────

const S: Transition = { type: 'spring', stiffness: 400, damping: 32, mass: 0.8 };
const S_CHECK: Transition = { type: 'spring', stiffness: 500, damping: 30 };
const FADE: Transition = { duration: 0.12, ease: [0.25, 0.1, 0.25, 1] };

const GPU: React.CSSProperties = {
  willChange: 'transform',
  transform: 'translateZ(0)',
  backfaceVisibility: 'hidden',
};
const RESET = { rotate: 0, x: 0, y: 0 };
const PACK_X = 22;

const TABS: { mode: ViewMode; label: string; icon: React.ElementType }[] = [
  { mode: 'list', label: 'List', icon: List },
  { mode: 'card', label: 'Grid', icon: LayoutGrid },
  { mode: 'pack', label: 'Pack', icon: Layers },
];

const VIEW_ORDER: ViewMode[] = ['list', 'card', 'pack'];

// ─── View-mode class maps (avoids repeated ternaries in render) ──────────────

const GRID_CLS: Record<ViewMode, string> = {
  list: 'flex flex-col gap-2',
  card: 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3',
  pack: 'h-64 flex items-center justify-center mt-4',
};

const CARD_CLS: Record<ViewMode, string> = {
  list: 'flex-row gap-4 w-full rounded-md border border-border bg-background p-3',
  card: 'flex-col gap-3 w-full items-start rounded-md border border-border bg-background p-3',
  pack: 'absolute w-56 h-56 items-center justify-center rounded-md border border-border bg-background p-2',
};

const IMG_CLS: Record<ViewMode, string> = {
  list: 'size-16 shrink-0 rounded-md border border-border',
  card: 'aspect-[4/3] w-full rounded-md border border-border',
  pack: 'size-full rounded-md border border-border',
};

const WRAP_CLS: Record<ViewMode, string> = {
  list: 'p-2',
  card: 'p-3',
  pack: 'py-4',
};

// ─── Sub-components ─────────────────────────────────────────────────────────

const ViewTabs = React.memo(function ViewTabs({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  const activate = (mode: ViewMode) => {
    onChange(mode);
    requestAnimationFrame(() => {
      document.getElementById(`view-tab-${mode}`)?.focus();
    });
  };

  return (
    <div
      role="tablist"
      aria-label="View mode"
      className="flex items-center gap-5 border-b border-border"
    >
      {TABS.map((t) => {
        const active = view === t.mode;
        return (
          <button
            key={t.mode}
            id={`view-tab-${t.mode}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="view-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.mode)}
            onKeyDown={(event) => {
              const index = VIEW_ORDER.indexOf(view);
              const next =
                event.key === 'ArrowRight'
                  ? VIEW_ORDER[(index + 1) % VIEW_ORDER.length]
                  : event.key === 'ArrowLeft'
                    ? VIEW_ORDER[(index - 1 + VIEW_ORDER.length) % VIEW_ORDER.length]
                    : null;
              if (next) {
                event.preventDefault();
                activate(next);
              }
            }}
            className={cn(
              'relative -mb-px flex items-center gap-1.5 border-b-2 px-0 pb-2 text-xs font-medium transition-colors',
              active
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            <t.icon size={14} strokeWidth={1.75} aria-hidden />
            {t.label}
          </button>
        );
      })}
    </div>
  );
});

const ItemInfo = React.memo(function ItemInfo({
  item,
  view,
}: {
  item: CollectionItem;
  view: ViewMode;
}) {
  const [checked, setChecked] = useState(false);
  const isCard = view === 'card';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, filter: 'blur(4px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.92, filter: 'blur(4px)' }}
      transition={FADE}
      className={cn(
        'flex flex-1 min-w-0 items-center justify-between gap-3',
        isCard ? 'w-full flex-col items-start gap-3' : 'px-0'
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-start gap-x-2 gap-y-1">
          <h3
            className={cn(
              'font-medium text-sm leading-tight transition-colors duration-200',
              checked
                ? 'text-muted-foreground line-through decoration-muted-foreground/50'
                : 'text-foreground'
            )}
          >
            {item.title}
          </h3>
          <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {item.badge}
          </span>
        </div>
        <span
          className={cn(
            'flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-opacity duration-200',
            checked && 'opacity-50'
          )}
        >
          <span className="flex size-5 shrink-0 items-center justify-center rounded-sm border border-border bg-muted/40 text-muted-foreground">
            {item.icon}
          </span>
          <span className="truncate">{item.subtitle}</span>
        </span>
      </div>

      {item.action ? (
        <div className="shrink-0">{item.action}</div>
      ) : (
        <motion.button
          type="button"
          role="checkbox"
          aria-checked={checked}
          onClick={() => setChecked((p) => !p)}
          className={cn(
            'shrink-0 flex items-center justify-center border transition-all duration-200 outline-none rounded-sm',
            isCard ? 'size-6' : 'size-7 mr-2',
            checked
              ? 'bg-card border-primary text-primary'
              : 'bg-card border-border text-foreground/80 hover:border-primary/40'
          )}
        >
          <AnimatePresence mode="wait">
            {checked && (
              <motion.span
                key="check"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={S_CHECK}
              >
                <Check size={isCard ? 14 : 16} strokeWidth={2.5} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      )}
    </motion.div>
  );
});

// ─── Main component ─────────────────────────────────────────────────────────

export interface AnimatedLayoutProps {
  items: CollectionItem[];
  defaultView?: ViewMode;
  heading?: string;
  meta?: string;
  className?: string;
}

export function AnimatedLayout({
  items,
  defaultView = 'list',
  heading = 'My Tasks',
  meta,
  className,
}: AnimatedLayoutProps) {
  const [view, setView] = useState<ViewMode>(defaultView);
  const len = items.length;

  return (
    <div className={cn('w-full font-sans select-none', className)}>
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-baseline gap-3">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">{heading}</h2>
            {meta ? <span className="editorial-label text-muted-foreground">{meta}</span> : null}
          </div>
          <ViewTabs view={view} onChange={setView} />
        </div>

        <div
          className={cn(
            'relative w-full flex flex-col items-stretch rounded-md border border-border bg-background',
            WRAP_CLS[view]
          )}
        >
          <LayoutGroup>
            <motion.div
              id="view-panel"
              role="tabpanel"
              aria-labelledby={`view-tab-${view}`}
              layout
              transition={S}
              style={GPU}
              className={cn('w-full relative', GRID_CLS[view])}
            >
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  transition={S}
                  style={{ ...GPU, zIndex: view === 'pack' ? len - i : 1 }}
                  animate={view === 'pack' ? { rotate: 0, x: (i - (len - 1) / 2) * PACK_X } : RESET}
                  className={cn('relative flex items-center bg-background p-1.5', CARD_CLS[view])}
                >
                  <motion.div
                    layout
                    transition={S}
                    className={cn('relative overflow-hidden shrink-0 bg-background', IMG_CLS[view])}
                  >
                    <motion.img
                      layout
                      transition={S}
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover block"
                    />
                  </motion.div>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {view !== 'pack' && (
                      <ItemInfo key={`${item.id}-info`} item={item} view={view} />
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>
          </LayoutGroup>
        </div>
      </div>
    </div>
  );
}

export default AnimatedLayout;
