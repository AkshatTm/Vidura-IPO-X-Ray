import type { Schemas } from "@/lib/api/client";

export type DocKind = "rhp" | "prospectus" | "drhp" | "udrhp";
/**
 * One row of the library. The ten showcase IPOs come from `/api/ipos`. In the static site every other
 * analysed document is added with `kind: "report"`: it opens its report (not the workspace) and shows
 * which document it is and when that document is dated (`doc_date`, ISO) instead of a listing month.
 */
export type Ipo = Schemas["IpoSummary"] & {
  kind?: "report";
  doc_type?: DocKind;
  doc_date?: string | null;
};

/** The date a row sorts and is labelled by: listing date for showcase IPOs, document date otherwise. */
export const rowDate = (i: Ipo): string => i.listing_date ?? i.doc_date ?? "";
export const isDraft = (i: Ipo) => i.doc_type === "drhp" || i.doc_type === "udrhp";
export type SortKey = "newest" | "largest" | "az";
export type FilterKey = "all" | "fresh" | "ofs";

const num = (v: string | null | undefined): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const hasFresh = (i: Ipo) => num(i.fresh_inr) > 0;
export const isPureOfs = (i: Ipo) => !hasFresh(i) && num(i.ofs_inr) > 0;

/** Fresh and OFS as shares of the issue; null when the split is not known. */
export function splitPct(i: Ipo): { fresh: number; ofs: number } | null {
  const total = num(i.issue_size_inr) || num(i.fresh_inr) + num(i.ofs_inr);
  if (total <= 0) return null;
  const fresh = Math.min(100, (num(i.fresh_inr) / total) * 100);
  return { fresh, ofs: 100 - fresh };
}

export function filterSortIpos(
  list: Ipo[],
  opts: { query: string; sort: SortKey; filter: FilterKey },
): Ipo[] {
  const q = opts.query.trim().toLowerCase();
  const out = list.filter((i) => {
    if (q && !`${i.company} ${i.sector ?? ""}`.toLowerCase().includes(q)) return false;
    if (opts.filter === "fresh") return hasFresh(i);
    if (opts.filter === "ofs") return isPureOfs(i);
    return true;
  });
  const cmp: Record<SortKey, (a: Ipo, b: Ipo) => number> = {
    newest: (a, b) => rowDate(b).localeCompare(rowDate(a)),
    largest: (a, b) => num(b.issue_size_inr) - num(a.issue_size_inr),
    az: (a, b) => a.company.localeCompare(b.company, "en", { sensitivity: "base" }),
  };
  return [...out].sort(cmp[opts.sort]);
}
