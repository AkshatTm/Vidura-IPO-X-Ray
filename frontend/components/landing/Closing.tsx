"use client";

import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";
import { Ambient } from "@/components/three/Ambient";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Rich } from "@/components/ui/Rich";
import { useT } from "@/lib/useT";

/** What Vidura will not do, set large on ink. */
export function WontDo() {
  const { t } = useT();
  const rows = ["land.no.1", "land.no.2", "land.no.3"] as const;
  return (
    <section id="wont" aria-labelledby="wont-h" className="relative overflow-hidden bg-band py-24 text-on-band md:py-36">
      <div aria-hidden className="hero-grain absolute inset-0" />
      <Ambient variant="seal" className="right-0 top-0 hidden h-[420px] w-[48%] opacity-80 md:block" />
      <div className="relative mx-auto max-w-[1240px] px-5 md:px-10">
        <SplitHeading as="h2" text={t("land.no.h")} className="text-[clamp(2rem,4.4vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.04em]" />
        <span id="wont-h" className="sr-only">
          {t("land.no.h")}
        </span>
        <ul className="mt-14 divide-y divide-white/10 border-y border-white/10">
          {rows.map((k) => (
            <Reveal as="li" key={k} className="group flex items-center justify-between gap-6 py-6 md:py-8">
              <span className="text-[clamp(1.2rem,2.4vw,2rem)] tracking-[-0.02em] transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-3">{t(k)}</span>
              <span aria-hidden className="h-px w-10 shrink-0 bg-stamp transition-[width] duration-500 ease-[var(--ease-out)] group-hover:w-20" />
            </Reveal>
          ))}
        </ul>
        <p className="mt-10 max-w-[60ch] text-lg leading-relaxed text-on-band-muted [&_a]:text-on-band">
          <Rich text={t("land.no.p")} />
        </p>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t } = useT();
  return (
    <section className="relative overflow-hidden bg-band-2 py-28 text-on-band md:py-44">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_120%,rgba(226,89,27,0.35),transparent_65%)]" />
      <Ambient variant="horizon" className="inset-x-0 bottom-0 h-[75%]" />
      <div className="relative mx-auto max-w-[1240px] px-5 text-center md:px-10">
        <SplitHeading
          as="h2"
          text={t("land.final.h")}
          className="mx-auto max-w-[16ch] text-[clamp(2.4rem,6.4vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
        />
        <div className="mt-12">
          <Magnetic>
            <Link href="/ipos" className="btn-primary">
              <span>{t("land.final.cta")}</span>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
