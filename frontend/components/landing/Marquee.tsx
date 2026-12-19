"use client";

import Link from "next/link";
import { useIpos } from "@/lib/api/hooks";
import { useT } from "@/lib/useT";

/** The analysed IPOs as two slow rows of names moving in opposite directions. Pauses on hover; still under reduced motion. */
export function IpoMarquee() {
  const { t } = useT();
  const { data } = useIpos();
  const list = data ?? [];
  if (list.length === 0) return null;
  const rows = [list, [...list].reverse()];
  return (
    <section aria-label={t("land.stat.ipos")} className="overflow-hidden border-t border-rule py-14 md:py-20">
      {rows.map((row, r) => (
        <div key={r} className="marquee group flex w-max gap-3 py-1.5" style={{ ["--dir" as string]: r === 0 ? "normal" : "reverse" }}>
          {[0, 1].map((dup) => (
            <ul key={dup} aria-hidden={dup === 1} className="flex shrink-0 gap-3">
              {row.map((i) => (
                <li key={`${dup}-${i.id}`}>
                  <Link
                    href={`/ipos/${i.id}`}
                    tabIndex={dup === 1 ? -1 : 0}
                    className="flex h-14 items-center gap-3 rounded-full border border-rule bg-surface px-6 text-lg font-medium tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-stamp hover:bg-stamp hover:text-on-accent"
                  >
                    {i.company.replace(/ (Limited|Ltd\.?)$/i, "")}
                    <span className="text-sm text-muted">{i.sector}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </section>
  );
}
