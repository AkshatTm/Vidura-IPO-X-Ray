"use client";

import { Reveal } from "@/components/motion/Reveal";
import type { StringKey } from "@/lib/copy";
import { useT } from "@/lib/useT";
import { Section } from "./Section";

const DOTS: ("ok" | "query" | "bad")[] = ["ok", "ok", "query", "ok", "ok", "bad", "ok", "query", "ok", "ok", "ok", "query", "ok"];
const TONE = { ok: "bg-[var(--ok)]", query: "bg-[var(--query)]", bad: "bg-[var(--bad)]" } as const;

function FactsArt() {
  return (
    <div aria-hidden className="space-y-2">
      {[62, 80, 48].map((w, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="h-2.5 rounded-full bg-surface-2" style={{ width: `${w}%` }} />
          <span className="h-2.5 w-10 rounded-full bg-text/80" />
          {i === 1 && <span className="num whitespace-nowrap rounded-md bg-stamp px-1.5 py-0.5 text-[11px] font-semibold text-on-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110">p. 3</span>}
        </div>
      ))}
    </div>
  );
}

function FlagsArt() {
  return (
    <div aria-hidden className="grid grid-cols-7 gap-2.5">
      {DOTS.map((d, i) => (
        <span
          key={i}
          className={`h-4 w-4 rounded-full ${TONE[d]} transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-125`}
          style={{ transitionDelay: `${i * 22}ms` }}
        />
      ))}
    </div>
  );
}

function PlainArt() {
  return (
    <div aria-hidden className="relative h-20">
      <div className="absolute inset-0 space-y-1.5 transition-[opacity,transform] duration-500 ease-[var(--ease-out)] group-hover:-translate-y-2 group-hover:opacity-0">
        {[100, 96, 99, 92, 98, 70].map((w, i) => (
          <span key={i} className="block h-1.5 rounded-full bg-text/25" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="absolute inset-0 translate-y-3 space-y-2.5 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-out)] group-hover:translate-y-0 group-hover:opacity-100">
        {[72, 54, 64].map((w, i) => (
          <span key={i} className="block h-3 rounded-full bg-stamp" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

function GaugeArt({ low, med, high }: { low: string; med: string; high: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 200 112" className="w-full" role="img" aria-label={`${low}, ${med}, ${high}`}>
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--rule)" strokeWidth="14" strokeLinecap="round" />
        <path d="M20 100 A80 80 0 0 1 73 25" fill="none" stroke="var(--ok)" strokeWidth="14" strokeLinecap="round" opacity="0.9" />
        <path d="M80 22.5 A80 80 0 0 1 127 25" fill="none" stroke="var(--query)" strokeWidth="14" opacity="0.9" />
        <path d="M134 29 A80 80 0 0 1 180 100" fill="none" stroke="var(--bad)" strokeWidth="14" strokeLinecap="round" opacity="0.9" />
        <g className="origin-[100px_100px] -rotate-[28deg] transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:rotate-[24deg]">
          <path d="M100 100 L100 36" stroke="var(--text)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="100" cy="100" r="7" fill="var(--text)" />
        </g>
      </svg>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>{low}</span>
        <span>{med}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

/** Four blocks, each with its own small picture, in a grid of unequal tiles. */
export function WhatYouGet() {
  const { t } = useT();
  const k = (n: 1 | 2 | 3 | 4, p: "h" | "b") => t(`land.get.${n}.${p}` as StringKey);
  const tile = "group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-panel)] border border-rule p-6 md:p-8 transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-out)] hover:-translate-y-1 hover:shadow-[var(--shadow-float)]";
  const text = (n: 1 | 2 | 3 | 4, dark?: boolean) => (
    <div>
      <h3 className="text-2xl font-semibold tracking-[-0.025em]">{k(n, "h")}</h3>
      <p className={`mt-2 max-w-[40ch] text-base leading-snug ${dark ? "text-on-band-muted" : "text-muted"}`}>{k(n, "b")}</p>
    </div>
  );
  return (
    <Section id="get" heading={t("land.get.h")}>
      <Reveal stagger className="grid gap-4 md:grid-cols-6">
        <div className={`${tile} min-h-[250px] bg-surface md:col-span-4`}>
          <FactsArt />
          <div className="mt-8">{text(1)}</div>
        </div>
        <div className={`${tile} min-h-[250px] bg-band-2 text-on-band md:col-span-2`}>
          <FlagsArt />
          <div className="mt-8">{text(2, true)}</div>
        </div>
        <div className={`${tile} min-h-[250px] bg-stamp-soft md:col-span-3`}>
          <PlainArt />
          <div className="mt-8">{text(3)}</div>
        </div>
        <div className={`${tile} min-h-[250px] bg-surface md:col-span-3`}>
          <GaugeArt low="Low" med="Medium" high="High" />
          <div className="mt-6">{text(4)}</div>
          <p className="mt-3 text-sm text-muted">{t("land.no.3")}</p>
        </div>
      </Reveal>
    </Section>
  );
}
