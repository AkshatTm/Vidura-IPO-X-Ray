"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Band } from "@/components/story/Band";
import { ComputeLedger } from "@/components/story/ComputeLedger";
import { Diagram } from "@/components/story/Diagram";
import { ModelCards } from "@/components/story/ModelCards";
import { ScrollStage } from "@/components/story/ScrollStage";
import { BUILD, BUILD_STATS, CATEGORY_LABELS, LINKS } from "@/lib/content/build";

const RiskFieldScene = dynamic(() => import("@/components/three/RiskFieldScene"), { ssr: false });

const FIELD = {
  total: BUILD_STATS.teacher.total,
  kept: BUILD_STATS.teacher.kept,
  dev: BUILD_STATS.classifier.dev,
  categories: (Object.entries(BUILD_STATS.teacher.categories) as [keyof typeof CATEGORY_LABELS, number][]).map(([k, n]) => ({ label: CATEGORY_LABELS[k], n })),
};

function Hero() {
  return (
    <>
      <SplitHeading as="h1" onLoad text={BUILD.hero} className="max-w-[13ch] text-[clamp(2.6rem,6vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.045em]" />
      <p className="mt-7 max-w-[46ch] text-[1.12rem] leading-relaxed text-on-band-muted">{BUILD.sub}</p>
    </>
  );
}

export function Build() {
  return (
    <>
      <ScrollStage label={BUILD.fieldLabel} intro={<Hero />} steps={[...BUILD.field]} scene={(p) => <RiskFieldScene data={FIELD} {...p} />} />

      <Band heading={BUILD.flow.h} lead={BUILD.flow.b.map((p) => <p key={p}>{p}</p>)}>
        <Diagram name="training" label={BUILD.flow.label} className="mt-14" />
      </Band>

      <section aria-labelledby="models-h" className="border-t border-rule">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-10 md:py-28">
          <h2 id="models-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {BUILD.models.h}
          </h2>
          <ModelCards />
          <Link href="/lab" className="link-underline hit font-medium text-accent-ink">
            {BUILD.models.link}
          </Link>
        </div>
      </section>

      <Band ink id="compute" heading={BUILD.ledger.h} lead={<p>{BUILD.ledger.b}</p>}>
        <ComputeLedger />
        <p className="mt-6 max-w-[62ch] text-sm text-on-band-muted">{BUILD.ledger.note}</p>
      </Band>

      <Band heading={BUILD.dropped.h} lead={<p>{BUILD.dropped.b}</p>}>
        <dl className="mt-10 max-w-4xl">
          {BUILD.dropped.rows.map((r) => (
            <div key={r.what} className="grid gap-x-10 gap-y-1 border-t border-rule py-5 md:grid-cols-[15rem_1fr]">
              <dt className="text-lg font-semibold">{r.what}</dt>
              <dd className="text-muted">{r.result}</dd>
            </div>
          ))}
        </dl>
      </Band>

      <section aria-labelledby="software-h" className="border-t border-rule bg-surface">
        <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-10 px-5 py-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-10 md:py-28">
          <div className="md:sticky md:top-28 md:self-start">
            <h2 id="software-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              {BUILD.software.h}
            </h2>
            <p className="mt-6 max-w-[40ch] text-[1.08rem] leading-relaxed text-muted">{BUILD.software.b}</p>
          </div>
          <ul>
            {BUILD.software.items.map((i) => (
              <li key={i.h} className="border-t border-rule py-6 first:border-0 first:pt-0">
                <h3 className="text-xl font-semibold tracking-tight">{i.h}</h3>
                <p className="mt-2 max-w-[56ch] text-muted">{i.b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Band id="agents" heading={BUILD.agents.h} lead={BUILD.agents.b.map((p) => <p key={p}>{p}</p>)}>
        <Diagram name="agents" label={BUILD.agents.label} className="mt-14" />
      </Band>

      <section aria-labelledby="honest-h" className="bg-band text-on-band">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-10 md:py-28">
          <h2 id="honest-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {BUILD.honest.h}
          </h2>
          <ul className="mt-10 max-w-3xl divide-y divide-white/10 border-y border-white/10 text-[1.08rem]">
            {BUILD.honest.items.map((i) => (
              <li key={i} className="py-5">
                {i}
              </li>
            ))}
          </ul>
          <h2 className="mt-20 text-2xl font-semibold tracking-tight">{BUILD.closing.h}</h2>
          <p className="mt-3 max-w-[52ch] text-on-band-muted">{BUILD.closing.b}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <a href={LINKS.repo} target="_blank" rel="noreferrer" className="btn-primary">
              <span>{BUILD.closing.repo}</span>
            </a>
            <a href={LINKS.huggingface} target="_blank" rel="noreferrer" className="link-underline hit font-medium">
              {BUILD.closing.weights}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
