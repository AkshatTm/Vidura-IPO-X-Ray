"use client";

import { useState } from "react";
import { STATIC } from "@/lib/api/client";
import { driveViewUrl, drivePreviewUrl, usePdfLinks, type PdfKind } from "@/lib/pdfs";
import { useT } from "@/lib/useT";
import { Drawer } from "./Drawer";

interface Props {
  /** Report doc id or showcase IPO id, the key in /data/pdfs.json. */
  id: string;
  className?: string;
}

/** Static site only: opens the original offer document (hosted in Google Drive) next to the page. */
export function OriginalPdf({ id, className = "text-accent-ink underline underline-offset-4" }: Props) {
  const { t } = useT();
  const pdfs = usePdfLinks(id, STATIC);
  const [open, setOpen] = useState<PdfKind | null>(null);
  if (!STATIC || pdfs.length === 0) return null;
  const shown = pdfs.find((p) => p.kind === open);
  const label = (kind: PdfKind) => (pdfs.length > 1 ? t(`pdf.open.${kind}`) : t("pdf.open"));
  return (
    <>
      {pdfs.map((p) => (
        <button key={p.kind} type="button" onClick={() => setOpen(p.kind)} className={className}>
          {label(p.kind)}
        </button>
      ))}
      {shown && (
        <Drawer title={t(`pdf.title.${shown.kind}`)} onClose={() => setOpen(null)} widthClass="sm:w-[min(900px,90vw)]">
          <iframe
            title={t(`pdf.title.${shown.kind}`)}
            src={drivePreviewUrl(shown.fileId)}
            loading="lazy"
            className="mt-4 min-h-0 w-full flex-1 border border-rule"
          />
          <a
            href={driveViewUrl(shown.fileId)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm text-accent-ink underline underline-offset-4"
          >
            {t("pdf.drive")}
          </a>
        </Drawer>
      )}
    </>
  );
}
