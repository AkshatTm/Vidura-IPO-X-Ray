import type { ReactNode } from "react";

/** One section of a story page: a large heading, then content on the page grid. `ink` makes it a dark band. */
export function Band({ id, heading, lead, ink = false, children }: { id?: string; heading: string; lead?: ReactNode; ink?: boolean; children?: ReactNode }) {
  const hid = `${id ?? heading.toLowerCase().replace(/\W+/g, "-")}-h`;
  return (
    <section id={id} aria-labelledby={hid} className={`relative scroll-mt-16 py-16 md:py-28 ${ink ? "bg-band text-on-band" : ""}`}>
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <h2 id={hid} className="max-w-[20ch] text-balance text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
          {heading}
        </h2>
        {lead && <div className={`mt-6 max-w-[62ch] space-y-4 text-[1.08rem] leading-relaxed ${ink ? "text-on-band-muted" : "text-muted"}`}>{lead}</div>}
        {children}
      </div>
    </section>
  );
}
