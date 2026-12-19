"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link, { useLinkStatus } from "next/link";
import { useState } from "react";
import { apiGet, type Schemas } from "@/lib/api/client";
import { formatDate, formatMoney, formatMonthYear, formatRupee } from "@/lib/format";
import { isDraft, type Ipo } from "@/lib/library";
import { useXray } from "@/lib/api/hooks";
import { fieldById, resolveField } from "@/lib/xray";
import { useT } from "@/lib/useT";
import { Spinner } from "@/components/ui/Spinner";
import { FreshOfsBar } from "./FreshOfsBar";

function Preview({ id }: { id: string }) {
  const { t } = useT();
  const { data } = useXray(id);
  if (!data) return null;
  const price = fieldById(data.fields, "offer_price");
  const face = fieldById(data.fields, "face_value");
  const managers = fieldById(data.fields, "book_running_lead_managers");
  const money = (f: typeof price) => {
    const r = f && resolveField(f);
    return r?.value?.kind === "money" && r.value.value_inr ? formatRupee(r.value.value_inr) : t("lib.notSet");
  };
  const count = managers?.value?.kind === "list" ? managers.value.items.length : null;
  return (
    <dl className="grid grid-cols-3 gap-4 text-sm">
      <div>
        <dt className="text-xs text-muted">{t("lib.offerPrice")}</dt>
        <dd className="font-medium">{money(price)}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted">{t("lib.faceValue")}</dt>
        <dd className="font-medium">{money(face)}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted">{t("lib.managers")}</dt>
        <dd className="font-medium">{count ?? "—"}</dd>
      </div>
    </dl>
  );
}

/** Inside a `<Link>`: shows a circle as soon as the click starts the navigation (useLinkStatus). */
function Pending() {
  const { t } = useT();
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span role="status" className="absolute right-2 top-1 inline-flex items-center gap-2 text-sm text-muted">
      <Spinner size={14} />
      <span>{t("load.row")}</span>
    </span>
  );
}

export function IpoRow({ ipo }: { ipo: Ipo }) {
  const { t } = useT();
  const qc = useQueryClient();
  const [peek, setPeek] = useState(false);

  const isReport = ipo.kind === "report";
  // Fetch what the destination asks for first, so the page has its data when it mounts.
  const warm = () => {
    if (isReport) {
      void qc.prefetchQuery({ queryKey: ["doc", ipo.id], queryFn: () => apiGet<Schemas["DocDetail"]>(`/api/docs/${ipo.id}`) });
      return;
    }
    setPeek(true);
    void qc.prefetchQuery({
      queryKey: ["xray", ipo.id],
      queryFn: () => apiGet<Schemas["XRayResponse"]>(`/api/ipos/${ipo.id}/xray`),
    });
    void qc.prefetchQuery({ queryKey: ["ipo", ipo.id], queryFn: () => apiGet<Schemas["IpoDetail"]>(`/api/ipos/${ipo.id}`) });
  };

  return (
    <li
      className="relative border-b border-rule last:border-b-0"
      onMouseEnter={warm}
      onMouseLeave={() => setPeek(false)}
      onFocusCapture={warm}
      onPointerDown={warm}
      onBlurCapture={() => setPeek(false)}
    >
      <Link
        href={isReport ? `/reports/${ipo.id}` : `/ipos/${ipo.id}`}
        className="grid gap-x-8 gap-y-3 rounded-[6px] px-2 py-5 hover:bg-surface-2 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.5fr)_5.5rem] md:items-center"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold tracking-tight">{ipo.company}</h2>
            {isDraft(ipo) && (
              <p className="mt-0.5 text-sm text-muted">
                <span className="mr-2 rounded-[4px] border border-rule px-1.5 py-px text-xs font-medium text-text">{t("lib.draftBadge")}</span>
                {t("lib.draftNote")}
              </p>
            )}
          </div>
        </div>
        <p className="text-sm text-muted">
          {isReport && ipo.doc_type
            ? ipo.doc_date
              ? t("lib.docDated", { kind: t(`lib.doc.${ipo.doc_type}`), date: formatDate(ipo.doc_date) })
              : t("lib.docUndated", { kind: t(`lib.doc.${ipo.doc_type}`) })
            : ipo.listing_date
              ? t("lib.listed", { month: formatMonthYear(ipo.listing_date) })
              : ""}
        </p>
        <div>
          <p className="text-xs text-muted">{t("lib.issueSize")}</p>
          <p className="font-medium">
            {ipo.issue_size_inr ? formatMoney(ipo.issue_size_inr, "crore") : t("lib.notSet")}
          </p>
        </div>
        <FreshOfsBar ipo={ipo} />
        <p className="text-sm text-muted md:text-right">{t("lib.pages", { n: ipo.rhp_pages })}</p>
        <Pending />
      </Link>
      {!isReport && ipo.report_doc_id && (
        <Link href={`/reports/${ipo.report_doc_id}`} className="absolute bottom-2 right-2 rounded-[4px] border border-rule px-2 py-0.5 text-xs hover:bg-surface-2">
          {t("lib.report")}
        </Link>
      )}
      {peek && (
        <div
          aria-hidden
          className="pointer-events-none absolute left-2 right-2 top-full z-10 hidden -translate-y-1 rounded-[10px] border border-rule bg-surface px-4 py-3 shadow-[var(--shadow-float)] md:block"
        >
          <Preview id={ipo.id} />
        </div>
      )}
    </li>
  );
}
