import { describe, expect, it } from "vitest";
import { filterRisks, questionKey, RISKS_PATH, staticPageUrl, staticUrl } from "./static";
import type { components } from "./types";

type Risk = components["schemas"]["Risk"];
type RisksPage = components["schemas"]["RisksPage"];

const risk = (rid: string, order: number, over: Partial<Risk> = {}): Risk =>
  ({
    rid,
    order,
    title: `Risk ${rid}`,
    body: "Body text",
    simple: null,
    category: "financial",
    importance: null,
    novelty: null,
    ...over,
  }) as Risk;

const page = (risks: Risk[]): RisksPage => ({ n_total: risks.length, groups: [], risks, queued: ["r9"] }) as RisksPage;

describe("staticUrl", () => {
  it("maps /api paths to exported JSON and drops the query", () => {
    expect(staticUrl("/api/ipos")).toBe("/data/ipos.json");
    expect(staticUrl("/api/docs/doc_ab/report")).toBe("/data/docs/doc_ab/report.json");
    expect(staticUrl("/api/docs/doc_ab/redflags?x=1")).toBe("/data/docs/doc_ab/redflags.json");
  });
  it("keeps the RHP and prospectus word boxes apart", () => {
    expect(staticUrl("/api/ipos/a/pages/3/words?doc=rhp")).toBe("/data/ipos/a/pages/3/words.json");
    expect(staticUrl("/api/ipos/a/pages/3/words?doc=prospectus")).toBe("/data/ipos/a/pages/3/words.prospectus.json");
  });
});

describe("staticPageUrl and questionKey", () => {
  it("builds page image and thumbnail urls", () => {
    expect(staticPageUrl("ather", "rhp", 12)).toBe("/data/pages/ather/rhp/12.webp");
    expect(staticPageUrl("ather", "prospectus", 12, 160)).toBe("/data/pages/ather/prospectus/12-160.webp");
  });
  it("ignores case, spacing and a final question mark", () => {
    expect(questionKey("  What will the  money be used for? ")).toBe("what will the money be used for");
    expect(questionKey("What will the money be used for")).toBe(questionKey("what will the money be used for?"));
  });
});

describe("RISKS_PATH", () => {
  it("matches only the risk list route", () => {
    expect(RISKS_PATH.test("/api/docs/doc_ab/risks?sort=importance")).toBe(true);
    expect(RISKS_PATH.test("/api/docs/doc_ab/risks")).toBe(true);
    expect(RISKS_PATH.test("/api/docs/doc_ab/risks/r1")).toBe(false);
  });
});

describe("filterRisks", () => {
  const all = page([
    risk("r1", 1, { importance: 0.2, category: "legal_litigation", novelty: 0.05 }),
    risk("r2", 2, { importance: 0.9, title: "Customer concentration", novelty: 0.5 }),
    risk("r3", 3, { importance: null }),
  ]);
  it("sorts by importance with unscored risks last, and clears the rewrite queue", () => {
    const out = filterRisks(all, new URLSearchParams({ sort: "importance" }), 0.1);
    expect(out.risks.map((r) => r.rid)).toEqual(["r2", "r1", "r3"]);
    expect(out.queued).toEqual([]);
  });
  it("sorts by document order", () => {
    const out = filterRisks(all, new URLSearchParams({ sort: "order" }), 0.1);
    expect(out.risks.map((r) => r.rid)).toEqual(["r1", "r2", "r3"]);
  });
  it("filters by category, text and unusual-only", () => {
    expect(filterRisks(all, new URLSearchParams({ category: "legal_litigation" }), 0.1).risks.map((r) => r.rid)).toEqual(["r1"]);
    expect(filterRisks(all, new URLSearchParams({ q: "concentration" }), 0.1).risks.map((r) => r.rid)).toEqual(["r2"]);
    expect(filterRisks(all, new URLSearchParams({ unusual_only: "true" }), 0.1).risks.map((r) => r.rid)).toEqual(["r1"]);
  });
});
