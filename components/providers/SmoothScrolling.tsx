'use client';

import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LenisContext = createContext<Lenis | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useGSAP(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Entrance animations (only run when hero elements are present)
    const heroElements = gsap.utils.toArray('.hero-rise, .hero-rise-delay, .hero-rise-late');
    if (heroElements.length > 0) {
      gsap.fromTo(
        heroElements,
        { autoAlpha: 0, y: 14, willChange: 'transform, opacity' },
        {
          autoAlpha: 1,
          y: 0,
          duration: reduceMotion ? 0 : 0.62,
          ease: 'power3.out',
          stagger: 0.09,
          clearProps: 'transform,visibility,opacity',
        }
      );
    }
    const drawLines = gsap.utils.toArray<SVGPathElement>('.draw-line');
    if (drawLines.length > 0) {
      gsap.fromTo(
        drawLines,
        { strokeDashoffset: 1, willChange: 'stroke-dashoffset' },
        {
          strokeDashoffset: 0,
          duration: reduceMotion ? 0 : 1.4,
          delay: 0.26,
          ease: 'power3.out',
          clearProps: 'strokeDashoffset',
        }
      );
    }

    // Lenis setup
    const lenisInstance = new Lenis({
      autoRaf: false,
      smoothWheel: !reduceMotion,
      syncTouch: false,
      duration: reduceMotion ? 0 : 1.1,
      anchors: { offset: 0 },
    });
    lenisRef.current = lenisInstance;
    setLenis(lenisInstance);

    const updateScrollTrigger = () => ScrollTrigger.update();
    const tickLenis = (time: number) => lenisInstance.raf(time * 1000);
    let scrollTimeout: ReturnType<typeof setTimeout> | undefined;
    const markScrolling = () => {
      document.body.classList.add('is-scrolling');
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        document.body.classList.remove('is-scrolling');
      }, 150);
    };

    lenisInstance.on('scroll', updateScrollTrigger);
    lenisInstance.on('scroll', markScrolling);
    gsap.ticker.add(tickLenis);
    ScrollTrigger.refresh();

    // Cleanup (useGSAP handles GSAP reverts; manual cleanup for Lenis + listeners)
    return () => {
      gsap.ticker.remove(tickLenis);
      lenisInstance.off('scroll', updateScrollTrigger);
      lenisInstance.off('scroll', markScrolling);
      lenisInstance.destroy();
      if (scrollTimeout) clearTimeout(scrollTimeout);
      document.body.classList.remove('is-scrolling');
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export const useLenis = () => useContext(LenisContext);
