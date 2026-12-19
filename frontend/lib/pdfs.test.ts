import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { drivePreviewUrl, driveViewUrl, pdfsFor, type PdfLinks } from "./pdfs";

const dataFile = (name: string) => resolve(__dirname, "..", "public", "data", name);

describe("committed pdfs.json", () => {
  const pdfs = JSON.parse(readFileSync(dataFile("pdfs.json"), "utf8")) as PdfLinks;
  const ipos = JSON.parse(readFileSync(dataFile("ipos.json"), "utf8")) as {
    id: string;
    report_doc_id: string | null;
  }[];
  const known = new Set(ipos.flatMap((i) => [i.id, i.report_doc_id].filter((v): v is string => !!v)));

  it("only keys known IPOs", () => {
    const unknown = Object.keys(pdfs).filter((k) => !known.has(k));
    expect(unknown).toEqual([]);
  });
  it("has non-empty Drive ids that are unique", () => {
    const ids = Object.values(pdfs).flatMap((e) => [e.draft, e.rhp, e.prospectus].filter((v) => v !== undefined));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(id).toMatch(/^[\w-]{10,}$/);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("gives every entry at least one document", () => {
    for (const [key, entry] of Object.entries(pdfs)) {
      expect(entry.draft || entry.rhp || entry.prospectus, key).toBeTruthy();
    }
  });
});

const links: PdfLinks = {
  "ather-energy-2025": { rhp: "AAA", prospectus: "BBB" },
  doc_b20f848efa1c1176: { prospectus: "CCC" },
};

describe("pdfsFor", () => {
  it("lists the RHP before the prospectus", () => {
    expect(pdfsFor(links, "ather-energy-2025")).toEqual([
      { kind: "rhp", fileId: "AAA" },
      { kind: "prospectus", fileId: "BBB" },
    ]);
  });
  it("returns only what exists and nothing for unknown ids", () => {
    expect(pdfsFor(links, "doc_b20f848efa1c1176")).toEqual([{ kind: "prospectus", fileId: "CCC" }]);
    expect(pdfsFor(links, "nope")).toEqual([]);
    expect(pdfsFor(undefined, "nope")).toEqual([]);
  });
  it("builds the Drive embed and open URLs", () => {
    expect(drivePreviewUrl("X")).toBe("https://drive.google.com/file/d/X/preview");
    expect(driveViewUrl("X")).toBe("https://drive.google.com/file/d/X/view");
  });
});
