"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { MarkIcon, type MarkState } from "@/components/facts/VerdictMark";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { Ambient } from "@/components/three/Ambient";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { useIpos, useLab } from "@/lib/api/hooks";
import type { StringKey } from "@/lib/copy";
import { detectionPct } from "@/lib/labStats";
import { gsap, setupGsap } from "@/lib/motion/gsap";
import { useT } from "@/lib/useT";

/** Five stages on one line. A vermilion rule fills as the page scrolls and each stage lights up when the rule reaches it. */
export function Pipeline() {
  const { t } = useT();
  const { data: ipos } = useIpos();
  const verifier = useLab("verifier").data;
  const pages = (ipos ?? []).reduce((n, i) => n + (i.rhp_pages ?? 0), 0);
  const caught = detectionPct(verifier);
  const root = useRef<HTMLElement>(null);

  const marks: { s: MarkState; k: StringKey }[] = [
    { s: "verified", k: "land.marks.verified" },
    { s: "unverifiable", k: "land.marks.unverifiable" },
    { s: "contradicted", k: "land.marks.contradicted" },
  ];
  const stages: { k: string; b: string; stat: { n: number; suffix?: string } | null; label?: string }[] = [
    { k: "upload", b: "land.pipe.upload.b", stat: { n: 50, suffix: " MB" } },
    { k: "parse", b: "land.pipe.parse.b", stat: pages ? { n: pages } : null, label: t("land.pipe.pages") },
    { k: "extract", b: "land.pipe.extract.b", stat: { n: 13 }, label: t("land.pipe.checks") },
    { k: "verify", b: "land.pipe.verify.b", stat: caught !== null ? { n: caught, suffix: "%" } : null, label: t("land.pipe.caught") },
    { k: "risk", b: "land.pipe.risk.b", stat: null },
  ];

  useGSAP(
    () => {
      setupGsap();
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const nodes = gsap.utils.toArray<HTMLElement>("[data-node]", el);
        gsap.set("[data-fill]", { scaleX: 0 });
        gsap.set(nodes, { opacity: 0.38 });
        gsap.to("[data-fill]", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-track]",
            start: "top 88%",
            end: "top 42%",
            scrub: 0.6,
            onUpdate: (self) => {
              nodes.forEach((n, i) => {
                const on = self.progress >= i / nodes.length + 0.04;
                gsap.to(n, { opacity: on ? 1 : 0.38, duration: 0.4, overwrite: true });
                n.querySelector("[data-dot]")?.classList.toggle("is-on", on);
              });
            },
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [] },
  );

  return (
    <section ref={root} id="steps" aria-labelledby="steps-h" className="relative overflow-hidden border-t border-rule py-16 md:py-24">
      <Ambient variant="stream" className="right-0 top-0 hidden h-[340px] w-[62%] opacity-70 md:block" />
      <div className="relative mx-auto max-w-[1240px] px-5 md:px-10">
        <SplitHeading as="h2" text={t("land.pipe.h")} className="text-[clamp(1.9rem,3.6vw,3.1rem)] font-semibold leading-[1.04] tracking-[-0.035em]" />
        <span id="steps-h" className="sr-only">
          {t("land.pipe.h")}
        </span>
        <div data-track className="relative mt-14 md:mt-20">
          <div aria-hidden className="absolute left-[19px] top-2 h-[calc(100%-1rem)] w-px bg-rule md:left-0 md:top-[19px] md:h-px md:w-full">
            <div data-fill className="h-full w-full origin-left bg-stamp md:origin-left" />
          </div>
          <ol className="relative grid gap-10 md:grid-cols-5 md:gap-6">
            {stages.map((st, i) => (
              <li key={st.k} data-node className="relative pl-14 md:pl-0 md:pt-14">
                <span
                  data-dot
                  className="num absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full border border-rule bg-bg text-base font-semibold transition-[background-color,color,border-color,transform] duration-500 ease-[var(--ease-out)] [&.is-on]:scale-110 [&.is-on]:border-stamp [&.is-on]:bg-stamp [&.is-on]:text-on-accent"
                >
                  {i + 1}
                </span>
                <h3 className="text-xl font-semibold tracking-tight">{t(`land.pipe.${st.k}` as StringKey)}</h3>
                <p className="mt-2 max-w-[24ch] text-base leading-snug text-muted">{t(st.b as StringKey)}</p>
                {st.stat && (
                  <p className="mt-5">
                    <CountUp value={st.stat.n} suffix={st.stat.suffix} className="text-4xl font-semibold tracking-[-0.04em]" />
                    {st.label && <span className="mt-1 block text-sm text-muted">{st.label}</span>}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
        <Reveal as="ul" className="mt-16 grid gap-3 md:grid-cols-3">
          {marks.map((m) => (
            <li key={m.s} className="flex items-start gap-3 rounded-[var(--radius-panel)] border border-rule bg-surface p-4 transition-[transform,border-color] duration-300 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-text/30">
              <MarkIcon state={m.s} size={20} />
              <span className="text-base leading-snug">
                <strong className="font-semibold">{t(`verdict.${m.s}`)}</strong>: {t(m.k)}
              </span>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
