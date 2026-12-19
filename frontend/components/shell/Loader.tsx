"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { startPerf, usePerf } from "@/lib/perf/perf";

/**
 * The opening screen. Behind it a short benchmark decides how much 3D this device gets (lib/perf).
 * It shows for at least a moment, so the page behind it is ready, and never longer than a few seconds.
 */
export function Loader() {
  const { tier } = usePerf();
  const [gone, setGone] = useState(false);
  const [minDone, setMinDone] = useState(false);

  useEffect(() => {
    void startPerf();
    const min = window.setTimeout(() => setMinDone(true), 1500);
    const max = window.setTimeout(() => setGone(true), 4200);
    return () => {
      window.clearTimeout(min);
      window.clearTimeout(max);
    };
  }, []);

  const leaving = minDone && tier !== "pending";
  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(() => setGone(true), 700);
    return () => window.clearTimeout(id);
  }, [leaving]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-loading", !gone);
    return () => document.documentElement.classList.remove("is-loading");
  }, [gone]);

  if (gone) return null;
  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] grid place-items-center bg-band transition-[opacity,visibility] duration-700 ease-[var(--ease-out)] ${leaving ? "invisible opacity-0" : "opacity-100"}`}
    >
      <div className="relative flex flex-col items-center gap-8">
        <div className="loader-mark relative h-20 w-20">
          <Image src="/logos/vidura-mark-dark.svg" alt="" fill priority sizes="80px" className="object-contain" />
        </div>
        <div className="h-px w-40 overflow-hidden bg-white/15">
          <div className="loader-bar h-full w-full origin-left bg-stamp" />
        </div>
      </div>
    </div>
  );
}
