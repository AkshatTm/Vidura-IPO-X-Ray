"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SceneBox } from "@/components/story/SceneBox";
import { SAMPLE_REPORT_DOC_ID } from "@/lib/showcase";
import { useT } from "@/lib/useT";

const MissingPageScene = dynamic(() => import("@/components/three/MissingPageScene"), { ssr: false });

/** The same row of pages as a still, for reduced motion or no WebGL. */
function RowStill() {
  return (
    <div className="flex h-full items-center justify-center gap-3 overflow-hidden md:gap-5">
      {[402, 403, 404, 405, 406].map((n) => (
        <div
          key={n}
          className={`num flex aspect-[1/1.414] w-[clamp(5.5rem,16vw,13rem)] shrink-0 items-end justify-center rounded-[3px] pb-4 text-lg font-semibold md:text-3xl ${
            n === 404 ? "border-2 border-dashed border-stamp text-stamp" : "bg-[#f4efe6] text-[#17161a]"
          }`}
        >
          {n}
        </div>
      ))}
    </div>
  );
}

/** 404: a filing that jumps from page 403 to page 405. */
export function MissingPage() {
  const { t } = useT();
  return (
    <section className="relative isolate overflow-hidden bg-band text-on-band">
      <div aria-hidden className="hero-grain absolute inset-0 -z-10" />
      <div role="img" aria-label={t("nf.scene")}>
        <SceneBox priority="hero" className="h-[44svh] md:h-[54svh]" fallback={<RowStill />}>
          {(active) => <MissingPageScene active={active} />}
        </SceneBox>
      </div>
      <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-4 md:px-10 md:pb-24">
        <h1 className="text-[clamp(2.4rem,5.4vw,4.6rem)] font-semibold leading-none tracking-[-0.045em]">{t("nf.title")}</h1>
        <p className="mt-5 max-w-[46ch] text-[1.12rem] leading-relaxed text-on-band-muted">{t("nf.body")}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link href="/ipos" className="btn-primary">
            <span>{t("nf.cta")}</span>
          </Link>
          <Link href={`/reports/${SAMPLE_REPORT_DOC_ID}`} className="link-underline hit font-medium">
            {t("land.sample")}
          </Link>
        </div>
      </div>
    </section>
  );
}
