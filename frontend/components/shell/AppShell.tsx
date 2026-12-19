"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { DemoMode } from "@/components/demo/DemoMode";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { StaticNotice } from "@/components/ui/StaticNotice";
import { ToastHost } from "@/components/ui/ToastHost";
import { useT } from "@/lib/useT";
import { ColdStartBanner } from "./ColdStartBanner";
import { Footer } from "./Footer";
import { NavBar } from "./NavBar";

/** Pages with full-width bands; they bring their own gutters. */
const FULL_BLEED = new Set(["/", "/how-it-works", "/build", "/lab", "/about"]);

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useT();
  // The workspace (/ipos/<id>) uses the full width for three panes.
  const path = usePathname();
  const wide = /^\/ipos\/[^/]+/.test(path);
  const bleed = FULL_BLEED.has(path);
  return (
    <>
      <a
        href="#main"
        className="sr-only-keep focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[6px] focus:bg-surface focus:px-3 focus:py-2"
      >
        {t("nav.skip")}
      </a>
      <SmoothScroll />
      <NavBar />
      <ColdStartBanner />
      <main id="main" className={bleed ? "w-full flex-1" : `mx-auto w-full flex-1 px-5 pt-6 md:px-10 md:pt-12 ${wide ? "max-w-[1760px]" : "max-w-[1240px]"}`}>
        {children}
      </main>
      <Footer />
      <ToastHost />
      <StaticNotice />
      <DemoMode />
    </>
  );
}
