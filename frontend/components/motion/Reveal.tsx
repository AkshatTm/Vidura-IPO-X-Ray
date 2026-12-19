"use client";

import { useGSAP } from "@gsap/react";
import { useRef, type ElementType, type ReactNode } from "react";
import { EASE_OUT, gsap, playOnView, setupGsap } from "@/lib/motion/gsap";

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Seconds before the reveal starts once in view. */
  delay?: number;
  /** Animate each direct child 80 ms apart instead of the block. */
  stagger?: boolean;
  y?: number;
};

/**
 * Fades and lifts its content in once, when it scrolls into view. The CSS rule on [data-reveal]
 * hides it only when scripting is on, so the page is complete without JavaScript and under
 * reduced motion.
 */
export function Reveal({ children, as: Tag = "div", className, delay = 0, stagger = false, y = 28 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      setupGsap();
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets = stagger ? Array.from(el.children) : [el];
        gsap.set(targets, { opacity: 0, y });
        el.setAttribute("data-revealed", "");
        const tween = gsap.to(targets, { opacity: 1, y: 0, duration: 1, ease: EASE_OUT, delay, stagger: stagger ? 0.08 : 0 });
        return playOnView(el, tween);
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [] },
  );
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
