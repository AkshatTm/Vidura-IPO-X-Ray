"use client";

import { useEffect, useRef, type CSSProperties, type ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Start straight away (the hero) instead of when the section scrolls into view. */
  onLoad?: boolean;
  delay?: number;
  /** Words from this index on get the accent colour. */
  accentFrom?: number;
};

/**
 * A heading whose words rise out of a mask, one after another. The motion is a CSS transition
 * (see [data-armed] in globals.css) switched on by an IntersectionObserver, so it needs no
 * animation library and the words stay real text for screen readers. Reduced motion shows them at once.
 */
export function SplitHeading({ text, as: Tag = "h2", className, onLoad = false, delay = 0, accentFrom }: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("data-armed", "");
    const reveal = () => window.setTimeout(() => el.setAttribute("data-in", ""), delay * 1000);
    if (onLoad) {
      const id = requestAnimationFrame(() => reveal());
      return () => cancelAnimationFrame(id);
    }
    // a sticky heading moves while it is pinned, so the enclosing section is what we watch
    const target = el.closest("section") ?? el;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          reveal();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -28% 0px" },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [delay, onLoad]);
  return (
    <Tag ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-top">
          <span
            data-w
            style={{ ["--i" as string]: i } as CSSProperties}
            className={`inline-block origin-bottom-left ${accentFrom !== undefined && i >= accentFrom ? "text-stamp" : ""}`}
          >
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
