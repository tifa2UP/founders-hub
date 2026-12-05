"use client";

import { useEffect, useRef } from "react";

import { makeSun } from "../home/sunShader";

// The homepage sun, small and live, for the apply page. Holds one still frame under Reduce Motion.
export default function ApplySun() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const sun = makeSun(canvas);
    if (!sun) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const frame = (now: number) => {
      // The corona reaches 1.4 radii out, so the disc is drawn smaller than the canvas.
      sun.draw(reduce ? 20 : 20 + now / 1000, canvas.clientWidth / 2 / 1.42, 2);
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="apply-sun" aria-hidden="true" />;
}
