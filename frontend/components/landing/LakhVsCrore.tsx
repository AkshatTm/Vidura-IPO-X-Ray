"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { EASE_OUT, gsap, playOnView, setupGsap } from "@/lib/motion/gsap";
import { useT } from "@/lib/useT";

/**
 * The two answers as two bars on one scale: the chatbot's ₹800 lakh is ₹8 crore, the page says
 * ₹800 crore. The bars grow when scrolled into view and the document's bar runs a hundred times longer.
 */
export function LakhVsCrore() {
  const { t } = useT();
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      setupGsap();
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const bars = el.querySelectorAll("[data-bar]");
        gsap.set(bars, { scaleX: 0 });
        const tl = gsap.timeline();
        tl.to(bars[0], { scaleX: 1, duration: 0.7, ease: EASE_OUT })
          .to(bars[1], { scaleX: 1, duration: 1.6, ease: "power3.inOut" }, "+=0.15")
          .fromTo("[data-stamp]", { scale: 1.8, opacity: 0, rotate: -14 }, { scale: 1, opacity: 1, rotate: -4, duration: 0.5, ease: "back.out(2.4)" }, "-=0.25");
        return playOnView(el, tl, "top 80%");
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [] },
  );
  return (
    <div ref={root} className="relative mt-10 max-w-2xl rounded-[var(--radius-panel)] border border-rule bg-surface p-6 shadow-[var(--shadow-card)] md:p-8">
      <dl className="space-y-7">
        <div>
          <dt className="text-sm text-muted">{t("land.bot.row1")}</dt>
          <dd className="mt-1 text-xl font-medium">{t("land.bot.row1v")}</dd>
          <div className="mt-3 h-3 rounded-full bg-surface-2">
            <div data-bar className="h-full w-[1%] origin-left rounded-full bg-[var(--chart-4)]" />
          </div>
        </div>
        <div>
          <dt className="text-sm text-muted">{t("land.bot.row2")}</dt>
          <dd className="mt-1 text-xl font-medium">{t("land.bot.row2v")}</dd>
          <div className="mt-3 h-3 rounded-full bg-surface-2">
            <div data-bar className="h-full w-full origin-left rounded-full bg-stamp" />
          </div>
        </div>
      </dl>
      <span
        data-stamp
        className="pointer-events-none absolute right-3 -top-4 rotate-[-4deg] rounded-md border-2 border-[var(--bad)] bg-surface px-3 py-1 text-sm font-semibold text-[var(--bad)] shadow-[var(--shadow-card)] md:-right-5"
      >
        {t("land.bot.verdictHead")}
      </span>
    </div>
  );
}
