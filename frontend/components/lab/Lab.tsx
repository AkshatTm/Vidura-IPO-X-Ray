"use client";

import { useLab, useLabB } from "@/lib/api/hooks";
import { useT } from "@/lib/useT";
import { LabExtractor } from "./LabExtractor";
import { ModelCards } from "@/components/story/ModelCards";
import { Bars } from "@/components/story/Bars";
import { ModelScale } from "@/components/story/ModelScale";
import { OtherMethods } from "@/components/story/OtherMethods";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { BUILD, LINKS, MODELS, OTHER_ML } from "@/lib/content/build";
import { LabFrame } from "./LabFrame";
import { LabChecks, LabClassifier, LabNovelty, LabSegmentation } from "./LabPhase2";
import { LabBench } from "./LabBench";
import { LabRewrites, LabRiskLevelCheck, LabSpeedCost } from "./LabPhase2More";
import { LabRetrieval } from "./LabRetrieval";
import { LabVerifier, LabWeak } from "./LabVerifier";

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-band text-on-band">
      <div aria-hidden className="hero-grain absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-x-10 px-5 pt-16 md:min-h-[82svh] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-10 md:py-10">
        <div>
          <SplitHeading as="h1" onLoad text={MODELS.title} className="text-[clamp(2.6rem,6vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.045em]" />
          <p className="mt-7 max-w-[38ch] text-[1.12rem] leading-relaxed text-on-band-muted">{MODELS.sub}</p>
          <p className="mt-6 text-sm text-on-band-muted">{MODELS.scaleNote}</p>
        </div>
        <ModelScale />
      </div>
    </section>
  );
}

/** Models page: the three fine-tuned models, then every result. Every section reads its own file and hides when the data is missing. */
export function Lab() {
  const { t } = useT();
  const ladder = useLab("ladder");
  const weak = useLab("weaklabels");
  const verifier = useLab("verifier");
  const retrieval = useLab("retrieval");
  const frontier = useLab("frontier");
  const loading = [ladder, weak, verifier, retrieval].every((q) => q.isPending);

  return (
    <>
    <Hero />
    <div className="mx-auto max-w-[1240px] px-5 pb-24 pt-10 md:px-10 md:pt-16">
      <section id="distillation" aria-labelledby="distil-h" className="grid scroll-mt-20 gap-x-16 gap-y-10 pb-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:pb-24">
        <div>
          <h2 id="distil-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {MODELS.distil.h}
          </h2>
          <div className="mt-6 max-w-[60ch] space-y-4 text-[1.08rem] leading-relaxed text-muted">
            {MODELS.distil.b.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <div className="md:self-center">
          <Bars {...MODELS.distil.chart} />
        </div>
      </section>
      <h2 className="sr-only">{BUILD.models.h}</h2>
      <ModelCards />
      <section id="methods" aria-labelledby="methods-h" className="scroll-mt-20 border-t border-rule py-16 md:py-24">
        <h2 id="methods-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
          {OTHER_ML.h}
        </h2>
        <p className="mt-5 max-w-[58ch] text-[1.08rem] text-muted">{OTHER_ML.b}</p>
        <OtherMethods />
      </section>
      <h2 className="mt-16 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">{MODELS.resultsH}</h2>
      <p className="mb-12 mt-5 max-w-[58ch] text-[1.08rem] text-muted">{MODELS.resultsB}</p>
      {loading ? (
        <div aria-hidden className="mt-12 space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-surface-2" />
          <div className="h-48 animate-pulse rounded-[10px] bg-surface-2" />
        </div>
      ) : (
        <>
          <LabExtractor data={ladder.data} />
          <LabWeak data={weak.data} />
          <LabVerifier data={verifier.data} />
          <LabRetrieval data={retrieval.data} />
          {frontier.data && (
            <LabFrame id="frontier" heading={t("lab.front.h")} shows={t("lab.front.shows")}>
              <p className="text-muted">{t("lab.missing")}</p>
            </LabFrame>
          )}
          <LabPhase2 />
        </>
      )}
      <p className="mt-6 max-w-2xl border-t border-rule pt-6 text-muted">
        {t("lab.foot")}{" "}
        <a href={LINKS.repo} target="_blank" rel="noreferrer" className="text-accent-ink underline underline-offset-4">
          {t("lab.foot.link")}
        </a>
      </p>
    </div>
    </>
  );
}

/** Phase 2 sections (B05 §7, E13–E24), in the spec's order; each hides when its file is missing. */
function LabPhase2() {
  const b = {
    segmentation: useLabB("segmentation").data,
    summary: useLabB("summary").data,
    redflags: useLabB("redflags").data,
    classifier: useLabB("classifier").data,
    simplify: useLabB("simplify").data,
    readability: useLabB("readability").data,
    novelty: useLabB("novelty").data,
    risklevel: useLabB("risklevel").data,
    latency: useLabB("latency").data,
    cost: useLabB("cost").data,
  };
  return (
    <>
      <LabSegmentation data={b.segmentation} />
      <LabChecks summary={b.summary} redflags={b.redflags} />
      <LabClassifier data={b.classifier} />
      <LabRewrites simplify={b.simplify} readability={b.readability} />
      <LabNovelty data={b.novelty} />
      <LabRiskLevelCheck data={b.risklevel} />
      <LabSpeedCost latency={b.latency} cost={b.cost} />
      <LabBench />
    </>
  );
}
