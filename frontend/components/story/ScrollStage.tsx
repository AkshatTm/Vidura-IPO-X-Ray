"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ScrollTrigger, setupGsap } from "@/lib/motion/gsap";
import { useMotionOk } from "@/lib/motion/useMotionOk";
import { useScene } from "@/lib/perf/perf";
import { useWebGL } from "./useWebGL";

export type StageStep = { h: string; b: string };
export type StageProgress = RefObject<number>;

/**
 * A pinned 3D scene with the story scrolling over it. `scene` gets a ref that runs from 0 to
 * steps.length - 1 as the steps pass the middle of the screen. The steps are ordinary text in the
 * page, so screen readers, reduced motion and browsers without WebGL get the same story as a list
 * (`fallback` is shown above it).
 */
export function ScrollStage({
  label,
  intro,
  steps,
  scene,
  fallback,
}: {
  label: string;
  intro: ReactNode;
  steps: StageStep[];
  scene: (p: { progress: StageProgress; active: boolean }) => ReactNode;
  fallback?: ReactNode;
}) {
  const motionOk = useMotionOk();
  const gl = useWebGL();
  const allowed = useScene("hero");
  const live = motionOk && gl && allowed;
  const progress = useRef(0);
  const box = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    const el = box.current;
    if (!el || !live) return;
    setupGsap();
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
    const update = () => {
      // on phones the text sits under the scene, so a step counts while its card is low on the screen
      const mid = window.innerHeight * (window.innerWidth < 768 ? 0.76 : 0.55);
      const centres = cards.map((c) => {
        const r = c.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let p = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        const a = centres[i] ?? 0;
        const b = centres[i + 1] ?? 0;
        if (mid >= b) p = i + 1;
        else if (mid > a) p = i + (mid - a) / (b - a);
      }
      progress.current = p;
      setStep((centres[0] ?? 0) > window.innerHeight ? -1 : Math.round(p));
    };
    const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: update });
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(Boolean(e?.isIntersecting));
        if (e?.isIntersecting) setSeen(true);
      },
      { rootMargin: "150px" },
    );
    io.observe(el);
    return () => {
      st.kill();
      io.disconnect();
    };
  }, [live]);

  return (
    <section ref={box} aria-label={label} className="relative isolate bg-band text-on-band">
      <div aria-hidden className={live ? "sticky top-0 -z-10 h-svh overflow-hidden" : "absolute inset-0 -z-10"}>
        <div className="hero-grain absolute inset-0" />
        {live && seen && <div className="absolute inset-0">{scene({ progress, active: near })}</div>}
      </div>
      <div className={`mx-auto max-w-[1240px] px-5 md:px-10 ${live ? "-mt-[100svh]" : ""}`}>
        <div className={`flex flex-col ${live ? "min-h-[92svh] justify-end pb-8 md:justify-center md:py-20" : "py-20"}`}>{intro}</div>
        {!live && fallback}
        <ol className={live ? "pb-[20svh]" : "grid gap-8 pb-20 pt-10 md:grid-cols-2"}>
          {steps.map((s, i) => (
            <li key={s.h} data-step className={live ? "flex min-h-[84svh] items-end pb-[6svh] md:items-center md:pb-0" : ""}>
              <div
                className={`max-w-[25rem] ${
                  live
                    ? `rounded-[14px] bg-band/85 p-5 transition-opacity duration-500 md:bg-transparent md:p-0 ${step === i || step === -1 ? "opacity-100" : "opacity-0 md:opacity-25"}`
                    : ""
                }`}
              >
                <h3 className="text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold leading-[1.08] tracking-[-0.03em]">{s.h}</h3>
                <p className="mt-3 text-[1.05rem] leading-relaxed text-on-band-muted">{s.b}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
