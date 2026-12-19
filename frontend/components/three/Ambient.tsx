"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMotionOk } from "@/lib/motion/useMotionOk";
import { useScene, type Priority } from "@/lib/perf/perf";
import type { AmbientVariant } from "./AmbientScene";

const AmbientScene = dynamic(() => import("./AmbientScene"), { ssr: false });

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * A decorative WebGL scene behind a section. It mounts only when the section is near the screen,
 * stops drawing when it leaves, and is not rendered at all without WebGL or with reduced motion.
 */
export function Ambient({ variant, className = "", priority = "ambient" }: { variant: AmbientVariant; className?: string; priority?: Priority }) {
  const motionOk = useMotionOk();
  const allowed = useScene(priority);
  const box = useRef<HTMLDivElement>(null);
  const [gl, setGl] = useState(false);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setGl(hasWebGL()));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        setNear(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} aria-hidden className={`pointer-events-none absolute ${className}`}>
      {gl && motionOk && allowed && seen ? <AmbientScene variant={variant} active={near} /> : null}
    </div>
  );
}
