"use client";

import { useSyncExternalStore } from "react";

/**
 * Decides how much 3D this device can draw. A short WebGL benchmark runs behind the loading screen
 * and sets a tier. Every 3D piece has a priority and asks `useScene(priority)` whether it may mount:
 *
 *  - hero     the one best scene of a page. Allowed on high and medium. On low it is replaced by a still,
 *             but it is tried again later (see `retest`), and shown as soon as the device proves it can.
 *  - feature  extra scenes inside a page. Allowed on high and medium.
 *  - ambient  decoration behind a section. High only.
 */
export type Tier = "pending" | "high" | "medium" | "low";
export type Priority = "hero" | "feature" | "ambient";

type State = { tier: Tier; heroOk: boolean; fps: number };

let state: State = { tier: "pending", heroOk: false, fps: 0 };
const listeners = new Set<() => void>();
const KEY = "vd_perf";

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

/** Frames per second of a small fragment-shader workload, drawn for `ms` milliseconds. 0 if WebGL fails. */
export function benchmark(ms: number): Promise<number> {
  return new Promise((resolve) => {
    let gl: WebGLRenderingContext | null = null;
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    try {
      gl = canvas.getContext("webgl", { powerPreference: "high-performance" });
    } catch {
      gl = null;
    }
    if (!gl) return resolve(0);
    const g = gl;
    const vs = "attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }";
    const fs = `precision mediump float; uniform float t;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec2 p = gl_FragCoord.xy/90.; float v=0.; float a=.5;
        for(int i=0;i<7;i++){ v+=a*n(p+t*.3); p*=2.03; a*=.5; }
        gl_FragColor = vec4(vec3(v),1.); }`;
    const sh = (type: number, src: string) => {
      const s = g.createShader(type);
      if (!s) return null;
      g.shaderSource(s, src);
      g.compileShader(s);
      return s;
    };
    const v = sh(g.VERTEX_SHADER, vs);
    const f = sh(g.FRAGMENT_SHADER, fs);
    const prog = g.createProgram();
    if (!v || !f || !prog) return resolve(0);
    g.attachShader(prog, v);
    g.attachShader(prog, f);
    g.linkProgram(prog);
    g.useProgram(prog);
    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, "p");
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    const tLoc = g.getUniformLocation(prog, "t");
    g.viewport(0, 0, 640, 360);

    const deltas: number[] = [];
    let last = 0;
    let start = 0;
    const frame = (now: number) => {
      if (!start) start = now;
      if (last) deltas.push(now - last);
      last = now;
      g.uniform1f(tLoc, now / 1000);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      g.finish();
      if (now - start < ms) requestAnimationFrame(frame);
      else {
        g.getExtension("WEBGL_lose_context")?.loseContext();
        const usable = deltas.slice(3).sort((a, b) => a - b);
        if (usable.length < 5) return resolve(0);
        // judge by the slower end of frames (75th percentile), so one fast stretch cannot hide stutter
        const p75 = usable[Math.floor(usable.length * 0.75)] ?? 1000;
        resolve(1000 / p75);
      }
    };
    requestAnimationFrame(frame);
  });
}

type NavExtra = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

function classify(fps: number): Tier {
  const nav = navigator as NavExtra;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = nav.deviceMemory ?? 8;
  const phone = window.matchMedia("(pointer: coarse)").matches && window.innerWidth < 820;
  if (nav.connection?.saveData || mem <= 2 || fps < 28) return "low";
  if (fps >= 50 && cores >= 4 && !phone) return "high";
  return "medium";
}

let started = false;

/** Runs the first measurement. Resolves when the tier is known. Safe to call more than once. */
export async function startPerf(): Promise<void> {
  if (started) return;
  started = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    set({ tier: "low", heroOk: false, fps: 0 });
    return;
  }
  try {
    const cached = sessionStorage.getItem(KEY);
    if (cached) {
      const c = JSON.parse(cached) as { tier: Tier; fps: number };
      if (c.tier !== "pending") {
        set({ tier: c.tier, heroOk: c.tier !== "low", fps: c.fps });
        scheduleRetest();
        return;
      }
    }
  } catch {
    /* no storage: measure */
  }
  const fps = await benchmark(1100);
  const tier = fps === 0 ? "low" : classify(fps);
  set({ tier, heroOk: tier !== "low", fps });
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ tier, fps }));
  } catch {
    /* ignore */
  }
  scheduleRetest();
}

let retests = 0;

/** If the first result was weak, try again a few times while the page is idle. A good result brings back the hero scene only. */
function scheduleRetest() {
  if (state.tier === "high" || retests >= 3) return;
  const wait = 7000 + retests * 15000;
  window.setTimeout(async () => {
    if (document.visibilityState !== "visible") return scheduleRetest();
    retests += 1;
    const fps = await benchmark(900);
    if (fps >= 52) set({ ...state, heroOk: true, fps });
    else scheduleRetest();
  }, wait);
}

/** A running scene reports that it cannot keep up: everything but the hero goes off, and the hero too if already weak. */
export function reportSlow(): void {
  if (state.tier === "high") set({ ...state, tier: "medium" });
  else if (state.tier === "medium") set({ ...state, tier: "low" });
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function usePerf(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** True when a scene of this priority may be drawn right now. False while the first measurement runs. */
export function useScene(priority: Priority): boolean {
  const s = usePerf();
  if (s.tier === "pending") return false;
  if (priority === "hero") return s.heroOk || s.tier !== "low";
  if (priority === "feature") return s.tier === "high" || s.tier === "medium";
  return s.tier === "high";
}
