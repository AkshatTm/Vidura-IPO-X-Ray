"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionOk } from "@/lib/motion/useMotionOk";
import { useWebGL } from "./useWebGL";

/** Mounts a WebGL scene when its box comes near the screen and pauses it when it leaves. Shows `fallback` without WebGL or with reduced motion. */
export function SceneBox({ children, fallback, className = "" }: { children: (active: boolean) => ReactNode; fallback?: ReactNode; className?: string }) {
  const live = useWebGL();
  const motionOk = useMotionOk();
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(Boolean(e?.isIntersecting));
        if (e?.isIntersecting) setSeen(true);
      },
      { rootMargin: "150px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={className}>
      {live && motionOk ? seen && children(near) : fallback}
    </div>
  );
}
