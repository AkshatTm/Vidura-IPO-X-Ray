"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Band } from "@/components/story/Band";
import { Diagram } from "@/components/story/Diagram";
import { NumberCheck } from "@/components/story/NumberCheck";
import { ScrollStage } from "@/components/story/ScrollStage";
import { HOW } from "@/lib/content/build";
import type { StringKey } from "@/lib/copy";
import { SAMPLE_REPORT_DOC_ID } from "@/lib/showcase";
import { useT } from "@/lib/useT";

const DocLayersScene = dynamic(() => import("@/components/three/DocLayersScene"), { ssr: false });

export function HowItWorks() {
  const { t } = useT();
  return (
    <>
      <ScrollStage
        label={HOW.stageLabel}
        steps={[...HOW.stage]}
        scene={(p) => <DocLayersScene {...p} />}
        intro={
          <>
            <SplitHeading as="h1" onLoad text={HOW.hero} className="max-w-[12ch] text-[clamp(2.6rem,6vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.045em]" />
            <p className="mt-7 max-w-[42ch] text-[1.12rem] leading-relaxed text-on-band-muted">{HOW.sub}</p>
            <p className="mt-8">
              <Link href={`/reports/${SAMPLE_REPORT_DOC_ID}`} className="link-underline hit font-medium">
                {t("land.sample")}
              </Link>
            </p>
          </>
        }
      />
      <Band heading={HOW.uploadH} lead={<p>{HOW.uploadB}</p>}>
        <Diagram name="upload" label={HOW.uploadLabel} className="mt-14" />
      </Band>
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <hr className="border-rule" />
      </div>
      <Band heading={HOW.answerH} lead={<p>{HOW.answerB}</p>}>
        <Diagram name="answer" label={HOW.answerLabel} className="mt-14" />
      </Band>
      <Band ink heading={HOW.checkH} lead={<p>{HOW.checkB}</p>}>
        <NumberCheck />
      </Band>
      <Band heading={HOW.faqH}>
        <dl className="mt-10 max-w-4xl">
          {([1, 2, 3] as const).map((n) => (
            <div key={n} className="grid gap-x-10 gap-y-2 border-t border-rule py-6 md:grid-cols-[18rem_1fr]">
              <dt className="text-lg font-semibold">{t(`how.faq${n}.q` as StringKey)}</dt>
              <dd className="text-muted">{t(`how.faq${n}.a` as StringKey)}</dd>
            </div>
          ))}
        </dl>
        <Link href="/build" className="btn-primary mt-10">
          <span>{HOW.next}</span>
        </Link>
      </Band>
    </>
  );
}
