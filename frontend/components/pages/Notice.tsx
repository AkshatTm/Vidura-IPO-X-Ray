"use client";

import { useT } from "@/lib/useT";

/** The page shown after a crash: one heading, one line, one button. */
export function Notice({ onReload }: { onReload?: () => void }) {
  const { t } = useT();
  const btn = "mt-8 inline-flex h-12 items-center rounded-[6px] bg-stamp px-6 font-medium text-on-accent transition-transform duration-150 active:scale-[0.97]";
  return (
    <div className="py-20 md:py-28">
      <h1 className="max-w-2xl text-[2.25rem] font-semibold leading-tight tracking-tight">{t("err500.title")}</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">{t("err500.body")}</p>
      <button type="button" onClick={onReload ?? (() => window.location.reload())} className={btn}>
        {t("err500.cta")}
      </button>
    </div>
  );
}
