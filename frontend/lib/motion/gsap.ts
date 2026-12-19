"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let ready = false;

/** Register GSAP plugins once, on the client. */
export function setupGsap(): typeof gsap {
  if (!ready && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    ready = true;
  }
  return gsap;
}

export { gsap, ScrollTrigger };

/** The house easing: fast start, long settle. Matches --ease-out in globals.css. */
export const EASE_OUT = "expo.out";

/**
 * Play a paused animation once its trigger scrolls into view. The animation is not tied to the
 * ScrollTrigger's own lifecycle (a `once` trigger kills what it owns), and it also plays when the
 * visitor jumps past the trigger or loads the page already scrolled.
 */
export function playOnView(trigger: Element, anim: gsap.core.Animation, start = "top 86%"): () => void {
  anim.pause(0);
  const go = () => {
    anim.play();
  };
  const st = ScrollTrigger.create({ trigger, start, onEnter: go, onLeave: go });
  if (st.progress > 0) go();
  return () => st.kill();
}
