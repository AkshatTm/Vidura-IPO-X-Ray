import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";

/** One results section: heading and the "what this shows" line stay in view on the left while the content scrolls. */
export function LabFrame({ id, heading, shows, children }: { id: string; heading: string; shows: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="grid scroll-mt-20 gap-x-14 gap-y-6 border-t border-rule py-10 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:py-14">
      <div className="md:sticky md:top-24 md:self-start">
        <h3 id={`${id}-h`} className="text-2xl font-semibold tracking-tight">{heading}</h3>
        <p className="mt-2 text-muted">{shows}</p>
      </div>
      <Reveal className="min-w-0">{children}</Reveal>
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="mt-4 max-w-2xl text-sm text-muted">{children}</p>;
}

/** One big number with its label (inside a `<dl>`). */
export function Stat({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <div>
      <dd className="text-4xl font-semibold tabular-nums tracking-tight">{value}</dd>
      <dt className="mt-2 text-muted">{label}</dt>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}

/** A plain bordered table with a header row; cells are passed in already formatted. */
export function LabTable({ head, rows }: { head: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  return (
    <div className="max-w-2xl overflow-x-auto rounded-[10px] border border-rule bg-surface">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-rule text-muted">
            {head.map((h) => (
              <th key={h} scope="col" className="p-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-rule last:border-0">
              {r.cells.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="p-3 font-medium">{c}</th>
                ) : (
                  <td key={i} className="p-3 font-mono tabular-nums">{c}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
