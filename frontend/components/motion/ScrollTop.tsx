"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/** Every page opens at its top (unless the address names an anchor), whatever the previous page's scroll was. */
export function ScrollTop() {
  const path = usePathname();
  useLayoutEffect(() => {
    if (window.location.hash) return;
    const top = () => {
      window.__lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };
    top();
    const id = requestAnimationFrame(top);
    return () => cancelAnimationFrame(id);
  }, [path]);
  return null;
}
