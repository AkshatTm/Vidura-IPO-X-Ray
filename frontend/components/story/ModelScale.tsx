"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { ScaleModel } from "@/components/three/ModelScaleScene";
import { MODELS } from "@/lib/content/build";
import { SceneBox } from "./SceneBox";

const ModelScaleScene = dynamic(() => import("@/components/three/ModelScaleScene"), { ssr: false });

// same order as MODELS.facts
const SCALE: ScaleModel[] = [
  { name: "Gemma 31B", note: "the teacher, not shipped", billions: 31, pos: [-1.35, 0.45, 0], taught: false },
  { name: "Student", note: "4B", billions: 4, pos: [1.35, 0.95, 0.3], taught: true },
  { name: "Risk classifier", note: "0.18B", billions: 0.184, pos: [1.7, -0.75, 0.5], taught: true },
  { name: "Extractor", note: "0.18B, taught by rules", billions: 0.184, pos: [0.2, -1.65, 0.6], taught: false },
];

/** The same comparison without WebGL: circles whose volume follows the parameter count. */
function ScaleStill({ picked, onPick }: { picked: number | null; onPick: (i: number | null) => void }) {
  return (
    <div className="flex h-full flex-wrap content-center items-center justify-center gap-5">
      {SCALE.map((m, i) => {
        const d = `calc(${Math.cbrt(m.billions / 31).toFixed(3)} * min(11rem, 44vw))`;
        return (
          <button
            key={m.name}
            type="button"
            aria-expanded={picked === i}
            onFocus={() => onPick(i)}
            onClick={() => onPick(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && onPick(i)}
            className="min-h-11 min-w-11 text-center text-xs text-on-band-muted"
          >
            <span className={`mx-auto block rounded-full border ${i ? "border-stamp bg-stamp/25" : "border-white/40"}`} style={{ width: d, height: d }} />
            <span className="mt-2 block font-medium text-on-band">{m.name}</span>
            {m.note}
          </button>
        );
      })}
    </div>
  );
}

/** The four models to scale. Pointing at one, tapping it or focusing its name shows how it was trained. */
export function ModelScale() {
  const [picked, setPicked] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);
  // phones always show a card, so the space kept for it is never empty
  const info = MODELS.facts[picked ?? 1];
  return (
    <div
      role="group"
      aria-label={MODELS.scaleLabel}
      className="relative pb-60 md:pb-0"
      onKeyDown={(e) => e.key === "Escape" && setPicked(null)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
    >
      <SceneBox className="relative h-[58svh] md:h-[74svh]" fallback={<ScaleStill picked={picked} onPick={setPicked} />}>
        {(active) => <ModelScaleScene models={SCALE} active={active} picked={picked} onPick={setPicked} card={card} />}
      </SceneBox>
      {/* Phones: docked under the scene. Wider screens: the scene moves it beside the model. */}
      <div ref={card} aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-5 md:bottom-0 md:right-auto md:w-[16.5rem]">
        {info && (
          <div key={info.name} className={`model-card rounded-[10px] border border-white/15 bg-band/95 p-4 text-sm ${picked === null ? "md:hidden" : ""}`}>
            <p className="text-base font-semibold">{info.name}</p>
            <dl className="mt-2 space-y-1.5">
              {info.rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.2rem_1fr] gap-2 leading-snug">
                  <dt className="text-on-band-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
