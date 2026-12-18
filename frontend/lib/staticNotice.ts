"use client";

import { create } from "zustand";

/** What the visitor tried that needs a live server (static showcase mode only). */
export type StaticFeature = "upload" | "chat" | "action";

interface StaticNoticeState {
  feature: StaticFeature | null;
  show: (f: StaticFeature) => void;
  close: () => void;
}

/** One popup at a time; `components/ui/StaticNotice.tsx` renders it. */
export const useStaticNotice = create<StaticNoticeState>()((set) => ({
  feature: null,
  show: (feature) => set({ feature }),
  close: () => set({ feature: null }),
}));
