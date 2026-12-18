// Static showcase mode (NEXT_PUBLIC_STATIC_SHOWCASE=1): the site has no backend. Every GET that the
// app would send to /api/* is answered from a JSON file that scripts/export_static_site.py wrote
// into public/data/, so the components stay the same in both modes.
//
//   /api/ipos                          -> /data/ipos.json
//   /api/docs/{id}/report              -> /data/docs/{id}/report.json
//   /api/docs/{id}/risks?sort=...      -> /data/docs/{id}/risks.json, filtered here like the server does
//
// Anything that needs a live server (upload, own questions, rewrites on demand) is refused with a
// popup explaining why (see components/ui/StaticNotice.tsx).
import type { components } from "./types";

type Risk = components["schemas"]["Risk"];
type RisksPage = components["schemas"]["RisksPage"];

export const STATIC = process.env.NEXT_PUBLIC_STATIC_SHOWCASE === "1";

/** Maps a same-origin API path (query string ignored) to the exported JSON file. */
export function staticUrl(path: string): string {
  const [pathname = "", query = ""] = path.split("?");
  // Word boxes exist per document: .../words.json (RHP) and .../words.prospectus.json.
  const doc = pathname.endsWith("/words") ? new URLSearchParams(query).get("doc") : null;
  const suffix = doc && doc !== "rhp" ? `.${doc}` : "";
  return `/data${pathname.replace(/^\/api/, "").replace(/\/$/, "")}${suffix}.json`;
}

/** A rendered page the exporter kept (only the pages that facts and prepared answers cite). */
export const staticPageUrl = (ipoId: string, doc: string, n: number, width?: number): string =>
  `/data/pages/${ipoId}/${doc}/${n}${width ? `-${width}` : ""}.webp`;

/** The text a prepared answer is looked up by: case, spacing and a final "?" do not matter. */
export const questionKey = (q: string): string => q.trim().toLowerCase().replace(/\s+/g, " ").replace(/[?.!\s]+$/, "");

/** Same as the server's `/risks` route, run on the full exported list. */
export function filterRisks(all: RisksPage, search: URLSearchParams, unusualBelow: number): RisksPage {
  const sort = search.get("sort") ?? "importance";
  const category = search.get("category");
  const q = (search.get("q") ?? "").trim().toLowerCase();
  const unusualOnly = search.get("unusual_only") === "true";
  let picked: Risk[] = all.risks;
  if (category) picked = picked.filter((r) => r.category === category);
  if (unusualOnly) picked = picked.filter((r) => r.novelty != null && r.novelty < unusualBelow);
  if (q) picked = picked.filter((r) => `${r.title}\n${r.body}\n${r.simple ?? ""}`.toLowerCase().includes(q));
  const by: Record<string, (a: Risk, b: Risk) => number> = {
    order: (a, b) => a.order - b.order,
    category: (a, b) => (a.category ?? "~").localeCompare(b.category ?? "~") || a.order - b.order,
    importance: (a, b) =>
      Number(a.importance == null) - Number(b.importance == null) || (b.importance ?? 0) - (a.importance ?? 0) || a.order - b.order,
  };
  return { ...all, risks: [...picked].sort(by[sort] ?? by.importance), queued: [] };
}

/** The matching "unusual" threshold (configs/risks.yaml, novelty.unusual_below); exported as meta.json. */
export const RISKS_PATH = /^\/api\/docs\/[^/?]+\/risks(\?.*)?$/;
