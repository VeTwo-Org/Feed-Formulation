import React, { useEffect, useRef } from "react";

const config = {
  name: "Rose Curve",
  tag: "r = a cos(kθ)",
  rotate: true,
  particleCount: 52,
  trailSpan: 0.17,
  durationMs: 5400,
  rotationDurationMs: 28000,
  pulseDurationMs: 2900,
  strokeWidth: 4.5,
  roseA: 9.2,
  roseABoost: 0.6,
  roseBreathBase: 0.72,
  roseBreathBoost: 0.28,
  roseK: 5,
  roseScale: 3.25,
  formula(config: {
    name?: string;
    tag?: string;
    rotate?: boolean;
    particleCount?: number;
    trailSpan?: number;
    durationMs?: number;
    rotationDurationMs?: number;
    pulseDurationMs?: number;
    strokeWidth?: number;
    roseA: any;
    roseABoost: any;
    roseBreathBase: any;
    roseBreathBoost: any;
    roseK: any;
    roseScale: any;
    formula?: (config: any) => string;
    point?: (
      progress: any,
      detailScale: any,
      config: any,
    ) => { x: number; y: number };
  }) {
    return [
      `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(${Math.round(config.roseK)}t)`,
      `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
      `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
    ].join("\n");
  },
  point(
    progress: number,
    detailScale: number,
    config: {
      name?: string;
      tag?: string;
      rotate?: boolean;
      particleCount?: number;
      trailSpan?: number;
      durationMs?: number;
      rotationDurationMs?: number;
      pulseDurationMs?: number;
      strokeWidth?: number;
      roseA: any;
      roseABoost: any;
      roseBreathBase: any;
      roseBreathBoost: any;
      roseK: any;
      roseScale: any;
      formula?: (config: any) => string;
      point?: (
        progress: any,
        detailScale: any,
        config: any,
      ) => { x: number; y: number };
    },
  ) {
    const t = progress * Math.PI * 2;
    const a = config.roseA + detailScale * config.roseABoost;
    const k = Math.round(config.roseK);
    const r =
      a *
      (config.roseBreathBase + detailScale * config.roseBreathBoost) *
      Math.cos(k * t);
    return {
      x: 50 + Math.cos(t) * r * config.roseScale,
      y: 50 + Math.sin(t) * r * config.roseScale,
    };
  },
};

const RoseCurve = () => {
  const groupRef = useRef<SVGGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const requestRef = useRef<number | null>(null);
  const particlesRef = useRef<SVGCircleElement[]>([]);
  const startedAtRef = useRef<number>(performance.now());

  useEffect(() => {
    const SVG_NS = "http://www.w3.org/2000/svg";
    const group = groupRef.current;
    const path = pathRef.current as SVGPathElement;

    path.setAttribute("stroke-width", String(config.strokeWidth));

    particlesRef.current = Array.from({ length: config.particleCount }, () => {
      const circle = document.createElementNS(
        SVG_NS,
        "circle",
      ) as SVGCircleElement;
      circle.setAttribute("fill", "currentColor");
      group?.appendChild(circle);
      return circle;
    });

    const normalizeProgress = (progress: number) => ((progress % 1) + 1) % 1;

    const getDetailScale = (time: number) => {
      const pulseProgress =
        (time % config.pulseDurationMs) / config.pulseDurationMs;
      const pulseAngle = pulseProgress * Math.PI * 2;
      return 0.52 + ((Math.sin(pulseAngle + 0.55) + 1) / 2) * 0.48;
    };

    const getRotation = (time: number) => {
      if (!config.rotate) return 0;
      return (
        -((time % config.rotationDurationMs) / config.rotationDurationMs) * 360
      );
    };

    const buildPath = (detailScale: number, steps = 480) => {
      return Array.from({ length: steps + 1 }, (_, index) => {
        const point = config.point(index / steps, detailScale, config);
        return `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
      }).join(" ");
    };

    function getParticle(index: number, progress: number, detailScale: number) {
      const tailOffset = index / (config.particleCount - 1);
      const point = config.point(
        normalizeProgress(progress - tailOffset * config.trailSpan),
        detailScale,
        config,
      );
      const fade = Math.pow(1 - tailOffset, 0.56);
      return {
        x: point.x,
        y: point.y,
        radius: 0.9 + fade * 2.7,
        opacity: 0.04 + fade * 0.96,
      };
    }

    const render = (now: number) => {
      const time = now - startedAtRef.current;
      const progress = (time % config.durationMs) / config.durationMs;
      const detailScale = getDetailScale(time);

      if (group)
        group.setAttribute("transform", `rotate(${getRotation(time)} 50 50)`);
      if (path) path.setAttribute("d", buildPath(detailScale));

      particlesRef.current.forEach((node, index) => {
        const particle = getParticle(index, progress, detailScale);
        node.setAttribute("cx", particle.x.toFixed(2));
        node.setAttribute("cy", particle.y.toFixed(2));
        node.setAttribute("r", particle.radius.toFixed(2));
        node.setAttribute("opacity", particle.opacity.toFixed(3));
      });

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);

    return () => {
      if (requestRef.current != null) cancelAnimationFrame(requestRef.current);
      particlesRef.current.forEach((circle) => circle.remove());
      particlesRef.current = [];
    };
  }, []);

  return (
    <div className="min-h-screen grid place-items-center bg-[#050505] text-[#f5f5f5] font-sans antialiased selection:bg-white/10">
      <div className="grid gap-5 justify-items-center p-8">
        {/* Frame الحاوية للـ SVG */}
        <div className="w-[min(72vmin,420px)] aspect-square grid place-items-center">
          <svg
            viewBox="0 0 100 100"
            fill="none"
            aria-hidden="true"
            className="w-full h-full overflow-visible"
          >
            <g ref={groupRef}>
              <path
                ref={pathRef}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-10"
              />
            </g>
          </svg>
        </div>

        {/* Meta المعلومات */}
        <div className="grid gap-1.5 text-center">
          <div className="text-[22px] font-bold">Rose Curve</div>
          <div className="text-[13px] tracking-[0.18em] uppercase text-white/[0.58]">
            r = a cos(kθ)
          </div>
        </div>

        {/* Formula المعادلة الرياضية */}
        <pre className="max-w-[min(92vw,720px)] px-4 py-3.5 border border-white/10 rounded-[14px] bg-white/3 text-white/82 font-mono text-[13px] leading-relaxed whitespace-pre-wrap m-0">
          {typeof config.formula === "function"
            ? config.formula(config)
            : config.formula}
        </pre>

        {/* Back Link الزر السفلي */}
        <a
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-full border border-white/[0.14] bg-white/4 text-white text-[13px] leading-none no-underline transition-all duration-180 ease-in-out hover:bg-white/8 hover:border-white/22 hover:-translate-y-px"
          href="https://paidax01.github.io/math-curve-loaders/"
          target="_blank"
          rel="noreferrer"
        >
          View All
        </a>
      </div>
    </div>
  );
};

export default RoseCurve;
