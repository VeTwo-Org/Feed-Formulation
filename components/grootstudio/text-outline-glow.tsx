'use client';

import React, { useId, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

import { cn } from '@/lib/utils';

const DEFAULT_COLORS = [
  'var(--primary-foreground)',
  'var(--color-ink-300)',
  'var(--color-ink-400)',
  'var(--color-ink-500)',
];

export interface TextHoverEffectProps {
  text: string;
  duration?: number;
  fontSize?: number;
  colors?: string[];
  textFill?: string;
  className?: string;
}

export const TextHoverEffect = ({
  text,
  duration,
  fontSize = 56,
  colors = DEFAULT_COLORS,
  textFill,
  className,
}: TextHoverEffectProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const maskGradientRef = useRef<SVGRadialGradientElement>(null);
  const animatedTextRef = useRef<SVGTextElement>(null);
  const [hovered, setHovered] = useState(false);
  const [maskPosition, setMaskPosition] = useState({ cx: '50%', cy: '50%' });

  const uid = useId().replace(/:/g, '');
  const textGradientId = `text-gradient-${uid}`;
  const revealMaskId = `reveal-mask-${uid}`;
  const textMaskId = `text-mask-${uid}`;

  const { contextSafe } = useGSAP(
    () => {
      gsap.fromTo(
        animatedTextRef.current,
        { strokeDashoffset: 1000, strokeDasharray: 1000 },
        {
          strokeDashoffset: 0,
          strokeDasharray: 1000,
          duration: 4,
          ease: 'power2.inOut',
        }
      );
    },
    { scope: svgRef }
  ) ?? {};

  const updateCursorPosition = (x: number, y: number) => {
    const svg = svgRef.current;
    if (!svg) return;

    const svgRect = svg.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height) return;

    const nextPosition = {
      cx: `${((x - svgRect.left) / svgRect.width) * 100}%`,
      cy: `${((y - svgRect.top) / svgRect.height) * 100}%`,
    };

    setMaskPosition(nextPosition);

    if (maskGradientRef.current) {
      const runTween = () => {
        gsap.to(maskGradientRef.current, {
          attr: nextPosition,
          duration: duration ?? 0,
          ease: 'power2.out',
        });
      };
      if (contextSafe) {
        contextSafe(runTween)();
      } else {
        runTween();
      }
    }
  };

  const handleMouseEnter = () => setHovered(true);
  const handleMouseLeave = () => setHovered(false);
  const handleMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
    updateCursorPosition(event.clientX, event.clientY);
  };

  const handleTouchStart = (event: React.TouchEvent<SVGSVGElement>) => {
    setHovered(true);
    const touch = event.touches[0];
    if (touch) updateCursorPosition(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (event: React.TouchEvent<SVGSVGElement>) => {
    const touch = event.touches[0];
    if (touch) updateCursorPosition(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => setHovered(false);

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 300 100"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={text}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className={cn('select-none', className)}
    >
      <defs>
        <linearGradient
          id={textGradientId}
          gradientUnits="userSpaceOnUse"
          x1="0%"
          x2="100%"
          y1="0%"
          y2="0%"
        >
          {hovered &&
            colors.map((color, idx) => (
              <stop
                key={idx}
                offset={colors.length === 1 ? '0%' : `${(idx / (colors.length - 1)) * 100}%`}
                style={{ stopColor: color }}
              />
            ))}
        </linearGradient>
        <radialGradient
          id={revealMaskId}
          ref={maskGradientRef}
          gradientUnits="userSpaceOnUse"
          r="25%"
          cx={maskPosition.cx}
          cy={maskPosition.cy}
        >
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </radialGradient>
        <mask id={textMaskId}>
          <rect x="0" y="0" width="100%" height="100%" fill={`url(#${revealMaskId})`} />
        </mask>
      </defs>

      {[0, 1, 2].map((_, idx) => (
        <text
          key={idx}
          ref={idx === 1 ? animatedTextRef : undefined}
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          strokeWidth="0.8"
          className={cn(
            'font-display font-semibold tracking-[-0.02em]',
            idx < 2 && 'stroke-primary-foreground/35',
            !textFill && 'fill-muted'
          )}
          stroke={idx === 2 ? `url(#${textGradientId})` : undefined}
          mask={idx === 2 ? `url(#${textMaskId})` : undefined}
          style={{
            ...(textFill ? { fill: textFill } : {}),
            fontSize,
            opacity: idx === 0 && !hovered ? 0 : idx === 0 ? 0.7 : 1,
          }}
        >
          {text}
        </text>
      ))}
    </svg>
  );
};

export const TextOutlineGlow = TextHoverEffect;
