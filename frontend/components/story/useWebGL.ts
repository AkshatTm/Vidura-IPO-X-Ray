"use client";

import { useSyncExternalStore } from "react";

let cached: boolean | null = null;

function probe(): boolean {
  if (cached === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      cached = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      cached = false;
    }
  }
  return cached;
}

/** True when the browser can draw WebGL2. False on the server, so the first paint is the still version. */
export function useWebGL(): boolean {
  return useSyncExternalStore(() => () => {}, probe, () => false);
}
