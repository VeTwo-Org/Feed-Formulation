'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';

import { cn } from '@/lib/utils';

/*
 * CipherReveal
 *
 * A local, dependency-free adaptation of the React Bits Pro "Cipher Reveal"
 * behavior: a headline decodes out of scrambled characters, left to right,
 * when it mounts. It uses the project's own font, color, and motion tokens.
 * The final copy is rendered in the DOM for SSR and assistive technology;
 * the visual glyphs are animated imperatively so there are no per-frame React
 * re-renders. Reduced-motion users see the finished headline immediately.
 */

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';

export type CipherRevealSegment = {
  text: string;
  className?: string;
};

export type CipherRevealProps = {
  segments: CipherRevealSegment[];
  className?: string;
  /** Total decode time in milliseconds. */
  duration?: number;
  /** Time spent scrambling before the first glyph locks, in milliseconds. */
  scramble?: number;
  /** Glyph mutation interval in milliseconds. */
  rate?: number;
  /** "auto" matches each glyph's case; a custom string supplies glyphs. */
  charset?: string;
  /** Starting opacity of scrambling characters. */
  scrambleOpacity?: number;
  trigger?: 'mount' | 'view';
};

type RenderedChar = {
  char: string;
  index: number;
  order: number | null;
};

type RenderedToken =
  { type: 'space'; value: string } | { type: 'word'; key: string; chars: RenderedChar[] };

type RenderedSegment = {
  className?: string;
  tokens: RenderedToken[];
};

function hash(value: number) {
  let x = Math.imul(value ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return x >>> 0;
}

function scrambledGlyph(source: string, tick: number, order: number, charset: string) {
  if (source === ' ' || source === '\u00a0') return source;

  const seed = hash(tick * 131 + order * 17 + 7);

  if (charset !== 'auto' && charset.length > 0) {
    return charset[seed % charset.length];
  }

  if (source >= 'A' && source <= 'Z') {
    return UPPER[seed % UPPER.length];
  }
  if (source >= 'a' && source <= 'z') {
    return LOWER[seed % LOWER.length];
  }
  if (source >= '0' && source <= '9') {
    return DIGITS[seed % DIGITS.length];
  }

  return source;
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function CipherReveal({
  segments,
  className,
  duration = 1500,
  scramble = 420,
  rate = 34,
  charset = 'auto',
  scrambleOpacity = 0.42,
  trigger = 'mount',
}: CipherRevealProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);

  const rendered = useMemo<RenderedSegment[]>(() => {
    let index = 0;
    let order = 0;

    return segments.map((segment, segmentIndex) => {
      const tokens: RenderedToken[] = [];
      let word: RenderedChar[] = [];
      let wordIndex = 0;

      const flushWord = () => {
        if (word.length === 0) return;
        tokens.push({
          type: 'word',
          key: `${segmentIndex}-${wordIndex++}`,
          chars: word,
        });
        word = [];
      };

      for (const char of Array.from(segment.text)) {
        if (char === ' ' || char === '\t' || char === '\n') {
          flushWord();
          tokens.push({ type: 'space', value: ' ' });
        } else {
          word.push({ char, index: index++, order: order++ });
        }
      }
      flushWord();

      return { className: segment.className, tokens };
    });
  }, [segments]);

  const fullText = useMemo(() => segments.map((segment) => segment.text).join(''), [segments]);

  const visibleCount = useMemo(
    () =>
      rendered.reduce(
        (count, segment) =>
          count +
          segment.tokens.reduce(
            (tokenCount, token) => tokenCount + (token.type === 'word' ? token.chars.length : 0),
            0
          ),
        0
      ),
    [rendered]
  );

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-cipher-glyph]'));
    if (nodes.length === 0) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceQuery.matches) return;

    const totalDuration = Math.max(duration, scramble + rate);
    const lockTimes = nodes.map((node) => {
      const order = Number(node.dataset.order ?? 0);
      const fraction = visibleCount <= 1 ? 0 : Math.min(1, order / (visibleCount - 1));
      return scramble + (totalDuration - scramble) * fraction;
    });

    let raf = 0;
    let startTime = 0;
    let lastTick = -1;
    let stopped = false;

    const paint = (elapsed: number) => {
      const tick = Math.floor(elapsed / Math.max(rate, 16));
      if (tick === lastTick) return;
      lastTick = tick;

      nodes.forEach((node, i) => {
        const char = node.dataset.char ?? '';
        const order = Number(node.dataset.order ?? i);
        if (elapsed >= lockTimes[i]) {
          if (node.textContent !== char) node.textContent = char;
          node.style.opacity = '1';
        } else {
          node.textContent = scrambledGlyph(char, tick, order, charset);
          node.style.opacity = String(scrambleOpacity);
        }
      });
    };

    const finish = () => {
      nodes.forEach((node) => {
        node.textContent = node.dataset.char ?? '';
        node.style.opacity = '1';
      });
    };

    const frame = (now: number) => {
      if (stopped) return;
      if (startTime === 0) startTime = now;
      const elapsed = now - startTime;

      paint(elapsed);

      if (elapsed < totalDuration) {
        raf = window.requestAnimationFrame(frame);
      } else {
        finish();
      }
    };

    const start = () => {
      if (startTime !== 0 || stopped) return;
      // Paint the scrambled state before the first frame so hydration shows
      // the reveal immediately instead of the finished headline flashing.
      paint(0);
      raf = window.requestAnimationFrame(frame);
    };

    let observer: IntersectionObserver | null = null;

    if (trigger === 'view') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            start();
            observer?.disconnect();
            observer = null;
          }
        },
        { threshold: 0.35 }
      );
      observer.observe(root);
    } else {
      start();
    }

    return () => {
      stopped = true;
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [charset, duration, rate, rendered, scramble, scrambleOpacity, trigger, visibleCount]);

  return (
    <span ref={rootRef} className={cn('inline', className)}>
      <span className="sr-only">{fullText}</span>
      <span aria-hidden="true" className="inline">
        {rendered.map((segment, segmentIndex) => (
          <span key={segmentIndex} className={segment.className}>
            {segment.tokens.map((token, tokenIndex) =>
              token.type === 'space' ? (
                token.value
              ) : (
                <span
                  key={`word-${token.key}-${tokenIndex}`}
                  className="inline-block whitespace-nowrap"
                >
                  {token.chars.map((item) => (
                    <span
                      key={item.index}
                      className="cipher-char relative inline-block align-baseline"
                    >
                      <span className="invisible whitespace-pre">{item.char}</span>
                      <span
                        data-cipher-glyph
                        data-char={item.char}
                        data-order={item.order ?? 0}
                        className="cipher-glyph absolute inset-0 flex items-center justify-center whitespace-pre"
                      >
                        {item.char}
                      </span>
                    </span>
                  ))}
                </span>
              )
            )}
          </span>
        ))}
      </span>
    </span>
  );
}
