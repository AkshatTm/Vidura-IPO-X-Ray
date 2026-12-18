"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { type StaticFeature, useStaticNotice } from "@/lib/staticNotice";
import { useT } from "@/lib/useT";

const REPO = "https://github.com/AkshatTm/Vidura-IPO-X-Ray";
const TITLE: Record<StaticFeature, "static.upload.title" | "static.chat.title" | "static.action.title"> = {
  upload: "static.upload.title",
  chat: "static.chat.title",
  action: "static.action.title",
};
const BODY: Record<StaticFeature, "static.upload.body" | "static.chat.body" | "static.action.body"> = {
  upload: "static.upload.body",
  chat: "static.chat.body",
  action: "static.action.body",
};

/** Explains why a live feature is switched off on the free static site. Esc, backdrop click or Close dismiss it. */
export function StaticNotice() {
  const { t } = useT();
  const feature = useStaticNotice((s) => s.feature);
  const close = useStaticNotice((s) => s.close);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!feature) return;
    const previous = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [feature, close]);

  if (!feature) return null;
  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-black/50 px-4"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="static-notice-title"
        className="w-full max-w-md rounded-[12px] border border-rule bg-surface p-6 shadow-[var(--shadow-float)]"
      >
        <h2 id="static-notice-title" className="text-xl font-semibold tracking-tight">
          {t(TITLE[feature])}
        </h2>
        <p className="mt-3 text-base">{t(BODY[feature])}</p>
        <p className="mt-3 text-sm text-muted">{t("static.why")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center rounded-[6px] bg-stamp px-4 font-medium text-on-accent"
          >
            {t("static.run")}
          </a>
          <Link
            href="/ipos"
            onClick={close}
            className="inline-flex h-11 items-center rounded-[6px] border border-rule px-4 text-sm hover:bg-surface-2"
          >
            {t("static.browse")}
          </Link>
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            className="inline-flex h-11 items-center px-3 text-sm text-muted hover:text-text"
          >
            {t("nav.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
