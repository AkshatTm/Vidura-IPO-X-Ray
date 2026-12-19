"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger, setupGsap } from "@/lib/motion/gsap";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Inertial scrolling driven by GSAP's ticker, so ScrollTrigger and Lenis share one clock. Off under reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    setupGsap();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, anchors: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("lenis");
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
      document.documentElement.classList.remove("lenis");
    };
  }, []);
  return null;
}
