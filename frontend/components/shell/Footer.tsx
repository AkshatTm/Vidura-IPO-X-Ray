"use client";

import Link from "next/link";
import { STATIC } from "@/lib/api/client";
import { useT } from "@/lib/useT";

const REPO = "https://github.com/AkshatTm/Vidura-IPO-X-Ray";

export function Footer() {
  const { t } = useT();
  return (
    <footer className="relative mt-0 overflow-hidden bg-band text-on-band">
      <div aria-hidden className="hero-grain absolute inset-0" />
      <div className="relative mx-auto max-w-[1240px] px-5 pb-10 pt-16 md:px-10 md:pt-24">
        <p className="max-w-[34ch] text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium leading-snug tracking-[-0.02em]">
          <strong className="font-semibold text-stamp">{t("footer.notAdviceBold")}</strong> {t("footer.notAdviceRest")}
        </p>
        <div className="mt-16 flex flex-col gap-8 border-t border-white/10 pt-8 text-sm text-on-band-muted md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            {STATIC && <p>{t("static.footer")}</p>}
            <p>
              {t("footer.built")} · {t("footer.data")}
            </p>
            <a href={REPO} target="_blank" rel="noreferrer" className="link-underline inline-block text-on-band">
              {t("footer.source")}
            </a>
          </div>
          <Link href="/" aria-label="Vidura, home" className="group">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
            <img src="/logos/vidura-logo-dark.svg" alt="" width={190} height={55} className="h-14 w-auto opacity-90 transition-[opacity,transform] duration-500 ease-[var(--ease-out)] group-hover:-translate-y-1 group-hover:opacity-100" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
