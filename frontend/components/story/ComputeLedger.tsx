"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { BUILD, BUILD_STATS } from "@/lib/content/build";
import { gsap, ScrollTrigger, setupGsap } from "@/lib/motion/gsap";

const C = BUILD_STATS.compute;
const TONE: Record<string, string> = {
  shipped: "bg-stamp",
  decision: "bg-[#f3b391]",
  rejected: "bg-[#8d8798]",
  setup: "bg-[#8d8798]",
};

/** The Colab balance running down job by job. Each bar starts where the last one ended; scrolling draws them in order. */
export function ComputeLedger() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      setupGsap();
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline();
        el.querySelectorAll("[data-row]").forEach((row, i) => {
          tl.from(row.querySelector("[data-fill]"), { scaleX: 0, duration: 1, ease: "none" }, i);
          tl.from(row.querySelectorAll("[data-t]"), { opacity: 0.15, duration: 0.5, ease: "none" }, i);
        });
        ScrollTrigger.create({ trigger: el, start: "top 78%", end: "bottom 62%", scrub: 0.5, animation: tl });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [] },
  );
  const offset = (i: number) => C.jobs.slice(0, i).reduce((a, j) => a + j.units, 0);
  return (
    <div ref={ref} className="mt-12">
      <ol>
        {C.jobs.map((j, i) => (
          <li key={j.key} data-row className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-2 border-t border-white/10 py-4 md:grid-cols-[15rem_minmax(0,1fr)_5rem] md:items-center">
            <div data-t>
              <span className="font-medium">{j.label}</span>
              <span className="block text-sm text-on-band-muted">{BUILD.outcome[j.outcome]}</span>
            </div>
            <div aria-hidden className="order-last col-span-2 h-4 md:order-none md:col-span-1 md:h-6">
              <div
                data-fill
                className={`h-full origin-left rounded-[3px] ${TONE[j.outcome]}`}
                style={{ marginLeft: `${(offset(i) / C.used) * 100}%`, width: `${(j.units / C.used) * 100}%` }}
              />
            </div>
            <span data-t className="num text-right text-xl font-semibold">
              {j.units.toFixed(1)}
            </span>
          </li>
        ))}
      </ol>
      <dl className="flex flex-wrap gap-x-12 gap-y-4 border-t border-white/10 pt-5 text-sm text-on-band-muted">
        <div className="flex gap-2">
          <dt>{BUILD.ledger.start}</dt>
          <dd className="num font-medium text-on-band">{C.start.toFixed(2)}</dd>
        </div>
        <div className="flex gap-2">
          <dt>{BUILD.ledger.end}</dt>
          <dd className="num font-medium text-on-band">{C.end.toFixed(2)}</dd>
        </div>
      </dl>
    </div>
  );
}
