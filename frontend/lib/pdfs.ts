// Links to the original offer-document PDFs on the static showcase site. The files live in a
// public Google Drive folder; /data/pdfs.json maps a site id (report doc id or showcase IPO id)
// to the Drive file id of each document. Only ids listed there get a "view the original" button.
import { useQuery } from "@tanstack/react-query";

export type PdfKind = "draft" | "rhp" | "prospectus";

export interface PdfEntry {
  /** A DRHP or UDRHP. */
  draft?: string;
  rhp?: string;
  prospectus?: string;
  pages?: number;
}

export type PdfLinks = Record<string, PdfEntry>;

export const PDFS_PATH = "/data/pdfs.json";

export const drivePreviewUrl = (fileId: string): string => `https://drive.google.com/file/d/${fileId}/preview`;
export const driveViewUrl = (fileId: string): string => `https://drive.google.com/file/d/${fileId}/view`;

/** The documents that exist for one id, in display order (draft, RHP, prospectus). */
export function pdfsFor(links: PdfLinks | undefined, id: string): { kind: PdfKind; fileId: string }[] {
  const entry = links?.[id];
  if (!entry) return [];
  const out: { kind: PdfKind; fileId: string }[] = [];
  if (entry.draft) out.push({ kind: "draft", fileId: entry.draft });
  if (entry.rhp) out.push({ kind: "rhp", fileId: entry.rhp });
  if (entry.prospectus) out.push({ kind: "prospectus", fileId: entry.prospectus });
  return out;
}

async function fetchPdfLinks(): Promise<PdfLinks> {
  const res = await fetch(PDFS_PATH);
  if (!res.ok) return {};
  return (await res.json()) as PdfLinks;
}

/** The PDFs known for `id`; empty while loading, when the file is missing or when `enabled` is false. */
export function usePdfLinks(id: string, enabled = true): { kind: PdfKind; fileId: string }[] {
  const { data } = useQuery({ queryKey: ["pdf-links"], queryFn: fetchPdfLinks, enabled, staleTime: Infinity });
  return pdfsFor(data, id);
}
