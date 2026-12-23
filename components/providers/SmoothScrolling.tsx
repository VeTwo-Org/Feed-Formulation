"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TransitionRouter } from "next-transition-router";

const LenisContext = createContext<Lenis | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reduceMotionRef.current = reduceMotion;

    const entranceContext = gsap.context(() => {
      gsap.fromTo(
        ".hero-rise, .hero-rise-delay, .hero-rise-late",
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: reduceMotion ? 0 : 0.62,
          ease: "power3.out",
          stagger: 0.09,
          clearProps: "transform,visibility,opacity",
        },
      );
      gsap.fromTo(
        ".draw-line",
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: reduceMotion ? 0 : 1.4,
          delay: 0.26,
          ease: "power3.out",
          clearProps: "strokeDashoffset",
        },
      );
    });

    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: !reduceMotion,
      syncTouch: false,
      duration: reduceMotion ? 0 : 1.1,
      anchors: { offset: 96 },
    });
    lenisRef.current = lenis;
    // The provider exposes this browser-only instance to descendants.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(lenis);

    const updateScrollTrigger = () => ScrollTrigger.update();
    const tickLenis = (time: number) => lenis.raf(time * 1000);
    let scrollTimeout: ReturnType<typeof setTimeout> | undefined;
    const markScrolling = () => {
      document.body.classList.add("is-scrolling");
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        document.body.classList.remove("is-scrolling");
      }, 150);
    };

    lenis.on("scroll", updateScrollTrigger);
    lenis.on("scroll", markScrolling);
    gsap.ticker.add(tickLenis);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tickLenis);
      lenis.off("scroll", updateScrollTrigger);
      lenis.off("scroll", markScrolling);
      lenis.destroy();
      entranceContext.revert();
      if (scrollTimeout) clearTimeout(scrollTimeout);
      document.body.classList.remove("is-scrolling");
      lenisRef.current = null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLenis(null);
    };
  }, []);

  const leavePage = (next: () => void) => {
    const tween = gsap.to("#main-content", {
      autoAlpha: 0,
      y: reduceMotionRef.current ? 0 : -10,
      duration: reduceMotionRef.current ? 0 : 0.2,
      ease: "power2.inOut",
      onComplete: next,
    });
    return () => tween.kill();
  };

  const enterPage = (next: () => void) => {
    const tween = gsap.fromTo(
      "#main-content",
      { autoAlpha: 0, y: reduceMotionRef.current ? 0 : 10 },
      {
        autoAlpha: 1,
        y: 0,
        duration: reduceMotionRef.current ? 0 : 0.28,
        ease: "power2.out",
        clearProps: "transform,visibility,opacity",
        onComplete: next,
      },
    );
    return () => tween.kill();
  };

  return (
    <LenisContext.Provider value={lenis}>
      <TransitionRouter auto leave={leavePage} enter={enterPage}>
        {children}
      </TransitionRouter>
    </LenisContext.Provider>
  );
}

export const useLenis = () => useContext(LenisContext);
