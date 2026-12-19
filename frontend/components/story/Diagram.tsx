"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import data from "@/lib/content/diagrams.json";
import { EASE_OUT, gsap, playOnView, setupGsap } from "@/lib/motion/gsap";

export type DiagramName = keyof typeof data.diagrams;

/**
 * A Mermaid diagram from docs/how-it-was-built.md, rendered to SVG ahead of time by
 * `pnpm diagrams`. Boxes settle in and the lines draw themselves once, on view. Phones get the
 * top-to-bottom drawing. `label` says in words what the picture shows.
 */
export function Diagram({ name, label, className = "" }: { name: DiagramName; label: string; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const svg = data.diagrams[name];
  useGSAP(
    () => {
      setupGsap();
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline();
        // only the drawing for this screen size is laid out; the other one stays still
        const visible = Array.from(el.querySelectorAll("svg")).filter((s) => s.clientWidth > 0);
        visible.forEach((s) => {
          const lines = Array.from(s.querySelectorAll<SVGPathElement>(".edgePaths path:not(.marker)"));
          lines.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });
          tl.from(s.querySelectorAll(".node"), { opacity: 0, duration: 0.6, ease: EASE_OUT, stagger: 0.07 }, 0);
          tl.to(lines, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut", stagger: 0.07 }, 0.2);
          tl.from(s.querySelectorAll(".marker, .edgeLabels"), { opacity: 0, duration: 0.3, stagger: 0.05 }, 0.6);
        });
        return playOnView(el, tl, "top 80%");
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [name] },
  );
  return (
    <figure ref={ref} role="img" aria-label={label} className={`diagram ${className}`}>
      <div aria-hidden className="hidden md:block" dangerouslySetInnerHTML={{ __html: svg.wide }} />
      <div aria-hidden className="mx-auto max-w-md md:hidden" dangerouslySetInnerHTML={{ __html: svg.tall }} />
    </figure>
  );
}
