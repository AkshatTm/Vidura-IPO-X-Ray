"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { EASE_OUT, gsap, playOnView, setupGsap } from "@/lib/motion/gsap";

const ROWS = [
  { who: "The answer says", amount: "₹800 crore", how: "800 × 1,00,00,000" },
  { who: "The page says", amount: "₹8,000 million", how: "8,000 × 10,00,000" },
];
const FULL = "8,00,00,00,000";

/** Two ways of writing one amount, each worked out to plain rupees and then compared. */
export function NumberCheck() {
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
          tl.from(row.querySelectorAll("[data-d]"), { yPercent: 110, duration: 0.7, ease: EASE_OUT, stagger: 0.035 }, 0.2 + i * 0.5);
        });
        tl.from("[data-verdict]", { scale: 1.5, opacity: 0, duration: 0.45, ease: "back.out(2)" }, "-=0.2");
        return playOnView(el, tl, "top 75%");
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [] },
  );
  return (
    <div ref={ref} className="mt-12 max-w-4xl">
      {ROWS.map((r) => (
        <div key={r.who} data-row className="grid gap-x-10 gap-y-2 border-t border-white/10 py-6 md:grid-cols-[14rem_1fr] md:items-end">
          <div>
            <p className="text-sm text-on-band-muted">{r.who}</p>
            <p className="text-2xl font-semibold">{r.amount}</p>
          </div>
          <div>
            <p className="text-sm text-on-band-muted">{r.how}</p>
            <p aria-label={`₹${FULL}`} className="num flex overflow-hidden text-[clamp(1.7rem,5.6vw,3.6rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
              {`₹${FULL}`.split("").map((ch, i) => (
                <span key={i} aria-hidden data-d className="inline-block">
                  {ch}
                </span>
              ))}
            </p>
          </div>
        </div>
      ))}
      <p className="border-t border-white/10 pt-6">
        <span data-verdict className="inline-block rounded-full bg-[#3ccb8b] px-4 py-1.5 font-semibold text-[#131216]">
          ✓ Matches
        </span>
      </p>
    </div>
  );
}
