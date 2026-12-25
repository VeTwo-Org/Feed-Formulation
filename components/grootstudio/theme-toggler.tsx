"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Theme = "light" | "dark";

export interface ThemeTogglerProps {
  direction?: "vertical" | "horizontal";
  duration?: number;
  defaultTheme?: Theme;
  onThemeChange?: (theme: Theme) => void;
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EASING = "cubic-bezier(0.76, 0, 0.24, 1)";

function peekNextThemeBg(): string {
  const html = document.documentElement;
  html.classList.toggle("dark");
  const bg = getComputedStyle(document.body).backgroundColor;
  html.classList.toggle("dark");
  return bg || getComputedStyle(document.body).color || "currentColor";
}

function subscribeToTheme(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

const subscribeToMounted = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

// ─── Component ────────────────────────────────────────────────────────────────

export function ThemeToggler({
  direction = "vertical",
  duration = 550,
  defaultTheme = "light",
  onThemeChange,
  className,
}: ThemeTogglerProps) {
  const mounted = useSyncExternalStore(
    subscribeToMounted,
    getMountedSnapshot,
    getServerMountedSnapshot
  );
  const getServerThemeSnapshot = useCallback((): Theme => defaultTheme, [
    defaultTheme,
  ]);
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const isDark = theme === "dark";
  const curtainRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const transitionIdRef = useRef(0);

  const isV = direction === "vertical";
  const scale0 = isV ? "scaleY(0)" : "scaleX(0)";
  const scale1 = isV ? "scaleY(1)" : "scaleX(1)";
  const originIn = isV ? "top center" : "left center";
  const originOut = isV ? "bottom center" : "right center";

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    []
  );

  const toggle = () => {
    const curtain = curtainRef.current;
    if (!curtain) return;

    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];

    const transitionId = ++transitionIdRef.current;
    const next: Theme = isDark ? "light" : "dark";
    curtain.style.background = peekNextThemeBg();

    curtain.style.transition = "none";
    curtain.style.transformOrigin = originIn;
    curtain.style.transform = scale0;

    curtain.getBoundingClientRect();
    curtain.style.transition = `transform ${duration}ms ${EASING}`;
    curtain.style.transform = scale1;

    const switchTimer = window.setTimeout(() => {
      if (transitionIdRef.current !== transitionId) return;
      document.documentElement.classList.toggle("dark", next === "dark");
      onThemeChange?.(next);

      curtain.style.transformOrigin = originOut;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (transitionIdRef.current !== transitionId) return;
          curtain.style.transform = scale0;
        });
      });
    }, duration);

    const resetTimer = window.setTimeout(() => {
      if (transitionIdRef.current !== transitionId) return;
      curtain.style.transition = "none";
      curtain.style.transform = scale0;
      curtain.style.transformOrigin = originIn;
    }, duration * 2 + 100);

    timersRef.current = [switchTimer, resetTimer];
  };

  return (
    <>
      {mounted &&
        createPortal(
          <div
            ref={curtainRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none"
            style={{ transform: scale0, transformOrigin: originIn, zIndex: 99999 }}
          />,
          document.body
        )}

      <button
        type="button"
        onClick={toggle}
        className={cn(
          "w-9 h-9 bg-muted text-muted-foreground border border-border flex items-center justify-center rounded-full cursor-pointer outline-none hover:bg-muted/50 transition-colors",
          className
        )}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </>
  );
}