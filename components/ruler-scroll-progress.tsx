"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useEffect, useState } from "react";

type Props = {
  activationThreshold?: number;
  hideThreshold?: number;
};

export function RulerScrollProgress({
  activationThreshold = 2,
  hideThreshold = 0.5,
}: Props) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const springValue = useSpring(scrollYProgress, {
    damping: 30,
    mass: 0.4,
    stiffness: 220,
  });
  const value = shouldReduceMotion ? scrollYProgress : springValue;

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [isRtl, setIsRtl] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const updateDirection = () => setIsRtl(root.getAttribute("dir") === "rtl");
    updateDirection();
    const observer = new MutationObserver(updateDirection);
    observer.observe(root, { attributes: true, attributeFilter: ["dir"] });
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const percent = latest * 100;
    if (percent >= activationThreshold) setVisible(true);
    else if (percent <= hideThreshold) setVisible(false);
  });

  useMotionValueEvent(value, "change", (latest) => {
    setProgress(Math.min(100, Math.max(0, latest * 100)));
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="scroll-progress"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          role="progressbar"
          aria-label="Page scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px]"
        >
          <motion.div
            className="h-full rounded-full bg-accent"
            style={{
              scaleX: progress / 100,
              transformOrigin: isRtl ? "right" : "left",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default RulerScrollProgress;
