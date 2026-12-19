"use client";

import type { ReactNode } from "react";
import { SplitHeading } from "@/components/motion/SplitHeading";

/** Heading pinned in the left column while the content scrolls past on the right. Stacks on phones. */
export function Section({ id, heading, children, wide }: { id?: string; heading: string; children: ReactNode; wide?: boolean }) {
  const hid = `${id ?? heading}-h`;
  return (
    <section id={id} aria-labelledby={hid} className="relative border-t border-rule py-20 md:py-32">
      <div className={`mx-auto max-w-[1240px] px-5 md:px-10 ${wide ? "" : "grid gap-x-16 gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"}`}>
        <div className={wide ? "" : "md:sticky md:top-28 md:self-start"}>
          <SplitHeading
            as="h2"
            text={heading}
            className="text-[clamp(1.9rem,3.6vw,3.1rem)] font-semibold leading-[1.04] tracking-[-0.035em]"
          />
          <span id={hid} className="sr-only">
            {heading}
          </span>
        </div>
        <div className={`min-w-0 ${wide ? "mt-8" : ""}`}>{children}</div>
      </div>
    </section>
  );
}
