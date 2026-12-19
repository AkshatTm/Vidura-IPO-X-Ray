"use client";

import dynamic from "next/dynamic";
import { useLab, useLabB } from "@/lib/api/hooks";
import { useT } from "@/lib/useT";
import { LabExtractor } from "./LabExtractor";
import { ModelCards } from "@/components/story/ModelCards";
import { SceneBox } from "@/components/story/SceneBox";
import { SplitHeading } from "@/components/motion/SplitHeading";
import type { ScaleModel } from "@/components/three/ModelScaleScene";
import { LINKS, MODELS } from "@/lib/content/build";
import { LabFrame } from "./LabFrame";
import { LabChecks, LabClassifier, LabNovelty, LabSegmentation } from "./LabPhase2";
import { LabBench } from "./LabBench";
import { LabRewrites, LabRiskLevelCheck, LabSpeedCost } from "./LabPhase2More";
import { LabRetrieval } from "./LabRetrieval";
import { LabVerifier, LabWeak } from "./LabVerifier";

const ModelScaleScene = dynamic(() => import("@/components/three/ModelScaleScene"), { ssr: false });

const SCALE: ScaleModel[] = [
  { name: "Gemma 31B", note: "the teacher, not shipped", billions: 31, pos: [-1.35, 0.45, 0], taught: false },
  { name: "Student", note: "4B", billions: 4, pos: [1.35, 0.95, 0.3], taught: true },
  { name: "Risk classifier", note: "0.18B", billions: 0.184, pos: [1.7, -0.75, 0.5], taught: true },
  { name: "Extractor", note: "0.18B, taught by rules", billions: 0.184, pos: [0.2, -1.65, 0.6], taught: false },
];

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
        <div role="img" aria-label={MODELS.scaleLabel} className="pb-8 md:pb-0">
          <SceneBox className="relative h-[58svh] md:h-[74svh]" fallback={<ScaleStill />}>
            {(active) => <ModelScaleScene models={SCALE} active={active} />}
          </SceneBox>
        </div>
      </div>
    </section>
  );
}

/** The same comparison without WebGL: circles whose volume follows the parameter count. */
function ScaleStill() {
  return (
    <div className="flex h-full flex-wrap content-center items-center justify-center gap-5">
      {SCALE.map((m, i) => {
        const d = `calc(${Math.cbrt(m.billions / 31).toFixed(3)} * min(11rem, 44vw))`;
        return (
          <div key={m.name} className="text-center text-xs text-on-band-muted">
            <div className={`mx-auto rounded-full border ${i ? "border-stamp bg-stamp/25" : "border-white/40"}`} style={{ width: d, height: d }} />
            <span className="mt-2 block font-medium text-on-band">{m.name}</span>
            {m.note}
          </div>
        );
      })}
    </div>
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
      <h2 className="sr-only">{MODELS.title}</h2>
      <ModelCards />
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
