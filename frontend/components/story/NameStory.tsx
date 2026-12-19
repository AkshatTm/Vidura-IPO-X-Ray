"use client";

import dynamic from "next/dynamic";
import { ABOUT } from "@/lib/content/build";
import { SceneBox } from "./SceneBox";

const LacHouseScene = dynamic(() => import("@/components/three/LacHouseScene"), { ssr: false });

/** The house and its tunnel as a still drawing, for reduced motion or no WebGL. */
function HouseStill() {
  return (
    <svg viewBox="0 0 420 300" className="mx-auto h-full w-full max-w-xl" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M60 210h260v-14H60zM74 196v-12h232v12M70 112h240v-12H70zM104 100l14-30h144l14 30M132 70l10-26h96l10 26M168 44l16-32h12l16 32M190 12V2" opacity=".8" />
      <path d="M84 184v-72M118 184v-72M152 184v-72M228 184v-72M262 184v-72M296 184v-72" opacity=".5" />
      <path className="text-stamp" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 12" d="M160 178h60M166 166h54M160 154h60M166 142h54M160 130h60M140 92h100M152 80h76M160 60h60" />
      <path d="M20 210h160M202 210h152M378 210h22M20 210v84M400 210v84" />
      <path d="M20 236h156M206 236h138M20 262h156M206 262h124M20 290h380" opacity=".3" />
      <path className="text-stamp" strokeWidth="2.5" d="M180 210v66h172l26-66M202 210v44h136l16-44" />
    </svg>
  );
}

/** Why the project is called Vidura, beside the house of lac from the story. */
export function NameStory() {
  const s = ABOUT.name;
  return (
    <section id="name" aria-labelledby="name-h" className="relative isolate scroll-mt-16 overflow-hidden bg-band text-on-band">
      <div aria-hidden className="hero-grain absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-6 px-5 py-16 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-10 md:py-24">
        <div>
          <h2 id="name-h" className="text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {s.h}
          </h2>
          <div className="mt-6 max-w-[54ch] space-y-4 text-[1.08rem] leading-relaxed text-on-band-muted">
            {s.b.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <figure>
          <div role="img" aria-label={s.label}>
            <SceneBox className="h-[42svh] md:h-[66svh]" fallback={<HouseStill />}>
              {(active) => <LacHouseScene active={active} />}
            </SceneBox>
          </div>
          <figcaption className="text-center text-sm text-on-band-muted">{s.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
