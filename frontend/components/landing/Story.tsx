"use client";

import { MarkIcon } from "@/components/facts/VerdictMark";
import { Reveal } from "@/components/motion/Reveal";
import { Rich } from "@/components/ui/Rich";
import { useT } from "@/lib/useT";
import { LakhVsCrore } from "./LakhVsCrore";
import { Section } from "./Section";

export function NewToIpos() {
  const { t } = useT();
  const items = [
    { h: "land.new.1.h", b: "land.new.1.b" },
    { h: "land.new.2.h", b: "land.new.2.b" },
    { h: "land.new.3.h", b: "land.new.3.b" },
  ] as const;
  return (
    <Section id="new" heading={t("land.new.h")}>
      <dl>
        {items.map((i) => (
          <Reveal key={i.h} className="group relative border-t border-rule py-10 first:border-t-0 first:pt-0">
            <span aria-hidden className="absolute left-0 top-0 h-px w-0 bg-stamp transition-[width] duration-700 ease-[var(--ease-out)] group-hover:w-full" />
            <dt className="text-[1.6rem] font-semibold leading-tight tracking-[-0.025em] transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1.5">
              {t(i.h)}
            </dt>
            <dd className="mt-3 max-w-[56ch] text-[1.08rem] leading-relaxed text-muted">
              <Rich text={t(i.b)} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}

export function Chatbot() {
  const { t } = useT();
  return (
    <Section id="chatbot" heading={t("land.bot.h")}>
      <Reveal>
        <p className="max-w-[58ch] text-[1.15rem] leading-relaxed text-muted">{t("land.bot.b")}</p>
      </Reveal>
      <LakhVsCrore />
      <Reveal className="mt-8 flex max-w-xl items-start gap-3">
        <span className="mt-1">
          <MarkIcon state="contradicted" size={22} />
        </span>
        <p className="text-lg leading-snug">
          <strong className="font-semibold text-[var(--bad)]">{t("land.bot.verdictHead")}</strong> {t("land.bot.verdict")}
        </p>
      </Reveal>
      <p className="mt-4 text-sm text-muted">{t("land.bot.caption")}</p>
    </Section>
  );
}
