"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { EASE_OUT, gsap, playOnView, setupGsap } from "@/lib/motion/gsap";

/** A number that counts up to its value when scrolled into view. Shows the final value without motion. */
export function CountUp({ value, decimals = 0, suffix = "", className }: { value: number; decimals?: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  useGSAP(
    () => {
      setupGsap();
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const o = { n: 0 };
        el.textContent = fmt(0);
        const tween = gsap.to(o, {
          n: value,
          duration: 1.8,
          ease: EASE_OUT,
          onUpdate: () => {
            el.textContent = fmt(o.n);
          },
        });
        return playOnView(el, tween, "top 92%");
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [value] },
  );
  return (
    <span ref={ref} className={`num ${className ?? ""}`}>
      {fmt(value)}
    </span>
  );
}
