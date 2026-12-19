"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { EASE_OUT, gsap, playOnView, setupGsap } from "@/lib/motion/gsap";

export type Bar = { label: string; v: number; show: string; main?: boolean };

/** Labelled horizontal bars on a zero-based scale that grow once on view. The value is always printed. */
export function Bars({ title, max, bars }: { title: string; max: number; bars: readonly Bar[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      setupGsap();
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.from(el.querySelectorAll("[data-fill]"), { scaleX: 0, duration: 1.3, ease: EASE_OUT, stagger: 0.14 });
        return playOnView(el, tween);
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [] },
  );
  return (
    <div ref={ref}>
      <h4 className="text-sm text-muted">{title}</h4>
      <dl className="mt-3 space-y-3">
        {bars.map((b) => (
          <div key={b.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <dt className={b.main ? "font-semibold" : "text-muted"}>{b.label}</dt>
              <dd className={`num ${b.main ? "text-xl font-semibold" : ""}`}>{b.show}</dd>
            </div>
            <div aria-hidden className="mt-1 h-2.5 overflow-hidden rounded-full bg-surface-2">
              <div data-fill className={`h-full origin-left rounded-full ${b.main ? "bg-stamp" : "bg-[var(--chart-4)]"}`} style={{ width: `${(b.v / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
