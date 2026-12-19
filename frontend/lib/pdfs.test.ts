import { describe, expect, it } from "vitest";
import { drivePreviewUrl, driveViewUrl, pdfsFor, type PdfLinks } from "./pdfs";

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
