"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitHeading } from "@/components/motion/SplitHeading";
import type { SceneState } from "@/components/three/HeroScene";
import { ScrollTrigger, setupGsap } from "@/lib/motion/gsap";
import { useMotionOk } from "@/lib/motion/useMotionOk";
import { useScene } from "@/lib/perf/perf";
import { SAMPLE_REPORT_DOC_ID } from "@/lib/showcase";
import { useT } from "@/lib/useT";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * The opening. A prospectus drawn in WebGL as a fan of pages, read by a vermilion scan line, on an
 * ink field. Scrolling out of the hero fans the pages apart. Without WebGL or with reduced motion
 * the same idea shows as a still.
 */
export function Hero() {
  const { t } = useT();
  const motionOk = useMotionOk();
  const allowed = useScene("hero");
  const [webgl, setWebgl] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const section = useRef<HTMLElement>(null);
  const state = useRef<SceneState>({ progress: 0, pointerX: 0, pointerY: 0 });
  const h1 = t("land.h1");
  const cut = h1.split(" ").length - 2; // the last two words carry the accent

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setWebgl(hasWebGL());
      setNarrow(window.innerWidth < 820);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    setupGsap();
    const el = section.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        state.current.progress = self.progress;
      },
    });
    return () => st.kill();
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    state.current.pointerX = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.current.pointerY = ((e.clientY - r.top) / r.height) * 2 - 1;
  };

  return (
    <section ref={section} onPointerMove={onMove} className="relative isolate flex flex-col overflow-hidden bg-band text-on-band md:block">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_72%_46%,rgba(226,89,27,0.16),transparent_62%),radial-gradient(ellipse_50%_50%_at_20%_100%,rgba(91,107,140,0.16),transparent_60%)]" />
        <div className="hero-grain absolute inset-0" />
        <div className="hero-grid absolute inset-0" />
      </div>

      <div aria-hidden className="hero-stage relative order-2 -mt-4 h-[54svh] w-full md:absolute md:inset-y-0 md:right-0 md:order-none md:mt-0 md:h-auto md:w-[72%] md:-z-10">
        {webgl && motionOk && allowed ? (
          <HeroScene state={state} count={narrow ? 5 : 9} />
        ) : (
          <Image src="/landing/hero-poster.webp" alt="" fill priority sizes="70vw" className="object-cover object-right opacity-70" />
        )}
      </div>

      <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-center px-5 pb-6 pt-16 md:min-h-[min(calc(100svh-4rem),860px)] md:px-10 md:py-20">
        <p className="hero-in max-w-[34ch] text-[0.95rem] text-on-band-muted" style={{ ["--i" as string]: 0 }}>
          {t("land.kicker")}
        </p>
        <SplitHeading
          as="h1"
          onLoad
          delay={0.15}
          text={h1}
          accentFrom={cut}
          className="mt-5 max-w-[13ch] text-[clamp(2.75rem,6.4vw,5.7rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
        />
        <p className="hero-in mt-8 max-w-[42ch] text-[1.15rem] leading-relaxed text-on-band-muted" style={{ ["--i" as string]: 6 }}>
          {t("land.sub")}
        </p>
        <div className="hero-in mt-10 flex flex-wrap items-center gap-x-8 gap-y-5" style={{ ["--i" as string]: 8 }}>
          <Magnetic>
            <Link href="/upload" className="btn-primary group">
              <span>{t("land.cta")}</span>
            </Link>
          </Magnetic>
          <Link href={`/reports/${SAMPLE_REPORT_DOC_ID}`} className="link-underline text-base font-medium text-on-band">
            {t("land.sample")}
          </Link>
        </div>
        <p className="hero-in mt-8 max-w-[52ch] text-sm text-on-band-muted" style={{ ["--i" as string]: 10 }}>
          {t("land.free")}
        </p>
      </div>
    </section>
  );
}
