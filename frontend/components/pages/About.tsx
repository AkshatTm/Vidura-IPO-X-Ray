"use client";

import Link from "next/link";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Band } from "@/components/story/Band";
import { NameStory } from "@/components/story/NameStory";
import { Ambient } from "@/components/three/Ambient";
import { Rich } from "@/components/ui/Rich";
import { ABOUT, LINKS } from "@/lib/content/build";
import type { StringKey } from "@/lib/copy";
import { useT } from "@/lib/useT";

const CONTACT = [
  { label: "Email", text: LINKS.email, href: `mailto:${LINKS.email}` },
  { label: "LinkedIn", text: "akshattm", href: LINKS.linkedin },
  { label: "GitHub", text: "AkshatTm", href: LINKS.github },
  { label: "Hugging Face", text: "AkshatTm", href: LINKS.huggingface },
];

function Contact() {
  return (
    <ul className="grid max-w-3xl gap-x-12 sm:grid-cols-2">
      {CONTACT.map((c) => (
        <li key={c.label} className="border-t border-white/15">
          <a
            href={c.href}
            {...(c.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
            className="group flex min-h-14 flex-wrap items-center justify-between gap-x-4 py-3 transition-colors duration-200 hover:text-stamp"
          >
            <span className="text-on-band-muted">{c.label}</span>
            <span className="font-medium">{c.text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function About() {
  const { t } = useT();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-band text-on-band">
        <div aria-hidden className="hero-grain absolute inset-0 -z-10" />
        <Ambient variant="horizon" priority="hero" className="inset-x-0 bottom-0 -z-10 h-[70%] opacity-70" />
        <div className="mx-auto flex max-w-[1240px] flex-col justify-center px-5 py-20 md:min-h-[78svh] md:px-10">
          <SplitHeading as="h1" onLoad text={ABOUT.hero} className="text-[clamp(2.6rem,6vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.045em]" />
          <p className="mt-7 max-w-[46ch] text-[1.15rem] leading-relaxed text-on-band-muted">{ABOUT.sub}</p>
          <div className="mt-12">
            <h2 className="sr-only">{ABOUT.contactH}</h2>
            <Contact />
          </div>
        </div>
      </section>

      <Band heading={ABOUT.whyH} lead={ABOUT.why.map((p) => <p key={p}>{p}</p>)} />
      <NameStory />

      <section aria-labelledby="skills-h" className="border-t border-rule">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-10 md:py-28">
          <h2 id="skills-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {ABOUT.skillsH}
          </h2>
          <Reveal stagger as="dl" className="mt-12">
            {ABOUT.skills.map((s) => {
              const cls = "link-underline hit font-medium text-accent-ink";
              return (
                <div key={s.h} className="grid gap-x-10 gap-y-2 border-t border-rule py-6 md:grid-cols-[14rem_1fr_11rem] md:items-baseline">
                  <dt className="text-xl font-semibold tracking-tight">{s.h}</dt>
                  <dd className="max-w-[56ch] text-muted">{s.b}</dd>
                  <dd className="md:text-right">
                    {s.href.startsWith("/") ? (
                      <Link href={s.href} className={cls}>
                        {s.link}
                      </Link>
                    ) : (
                      <a href={s.href} target="_blank" rel="noreferrer" className={cls}>
                        {s.link}
                      </a>
                    )}
                  </dd>
                </div>
              );
            })}
          </Reveal>
        </div>
      </section>

      <section aria-label={t("about.limits.h")} className="border-t border-rule bg-surface">
        <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-12 px-5 py-16 md:grid-cols-2 md:px-10 md:py-24">
          <div>
            <h2 className="text-2xl font-semibold">{t("about.limits.h")}</h2>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-muted">
              {([1, 2, 4, 9, 5, 6, 7, 8] as const).map((n) => (
                <li key={n}>{t(`about.limits.${n}` as StringKey)}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-8 text-muted">
            <div>
              <h2 className="text-2xl font-semibold text-text">{t("about.data.h")}</h2>
              <p className="mt-3">{t("about.data.b")}</p>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-text">{t("about.advice.h")}</h2>
              <p className="mt-3">
                <Rich text={t("land.no.p")} />
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-text">{t("about.licence.h")}</h2>
              <p className="mt-3">{t("about.licence.b")}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
