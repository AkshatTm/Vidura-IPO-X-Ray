"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector3, type Group } from "three";
import { rng } from "./paperTexture";
import { placeLabels } from "./placeLabels";

export type RiskFieldData = {
  total: number;
  kept: number;
  dev: number;
  categories: { label: string; n: number }[];
};

const ROW_H = 0.46;
const STACK = 9;
const ROW_W = 4.6; // length of the longest category row, before scaling
const FOV = 42;
const DIST = 7.2;
const HALF_H = Math.tan(((FOV / 2) * Math.PI) / 180) * DIST; // half the visible height at z = 0
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Where the cloud and the category rows sit, so neither touches the text at this screen size. */
function layout(w: number, h: number) {
  const unit = (2 * HALF_H) / h; // world units per pixel
  const halfW = (w / 2) * unit;
  if (w < 820) {
    // phones: the scene fills the top of the screen and the text sits under it
    const start = 164;
    return {
      cloud: { x: 0, y: HALF_H - h * 0.27 * unit, s: halfW * 0.27 },
      rows: { x: start * unit - halfW, y: HALF_H - h * 0.31 * unit, sx: ((w - start - 18) * unit) / ROW_W, sy: 0.42 },
    };
  }
  const textRight = Math.max(0, (w - 1240) / 2) + 40 + 400;
  const start = textRight + 200;
  return {
    cloud: { x: halfW * 0.6, y: 0, s: Math.min(0.76, halfW * 0.148) },
    rows: { x: start * unit - halfW, y: -32 * unit, sx: Math.max(0.3, ((w - start - 48) * unit) / ROW_W), sy: 0.88 },
  };
}

/** Target of every point at each act: a loose cloud, then a row per category. */
function build(data: RiskFieldData) {
  const rand = rng(2026);
  const n = data.total;
  const cloud = new Float32Array(n * 3);
  const bin = new Float32Array(n * 3);
  const meta = new Float32Array(n * 3); // dropped?, dev?, random
  const rows = data.categories.length;
  const col = ROW_W / Math.ceil(Math.max(...data.categories.map((c) => c.n)) / STACK);
  let row = 0;
  let left = data.categories[0]?.n ?? 0;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const r = 1.35 + rand() * 1.75;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    cloud.set([r * Math.sin(ph) * Math.cos(th) * 1.25, r * Math.cos(ph) * 0.86, r * Math.sin(ph) * Math.sin(th)], i * 3);
    const dropped = i >= data.kept;
    if (!dropped) {
      while (left === 0 && row < rows - 1) {
        row++;
        left = data.categories[row]?.n ?? 0;
        k = 0;
      }
      bin.set([Math.floor(k / STACK) * col, ((rows - 1) / 2 - row) * ROW_H + ((k % STACK) - STACK / 2) * 0.026, 0], i * 3);
      k++;
      left--;
    }
    meta.set([dropped ? 1 : 0, !dropped && rand() < data.dev / data.kept ? 1 : 0, rand()], i * 3);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(cloud, 3));
  g.setAttribute("aBin", new BufferAttribute(bin, 3));
  g.setAttribute("aMeta", new BufferAttribute(meta, 3));
  return g;
}

const VERT = /* glsl */ `
  attribute vec3 aBin;
  attribute vec3 aMeta;
  uniform float uP, uTime, uSize;
  varying vec3 vColor;
  varying float vAlpha;
  uniform vec3 uPaper, uHot;
  float ease(float t) { t = clamp(t, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
  void main() {
    float seed = aMeta.z;
    // act 0 to 1: a reading line sweeps through the cloud and each point it passes is labelled
    float a = uTime * 0.07;
    vec3 c = position;
    c.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * c.xz;
    c += 0.05 * vec3(sin(uTime * 0.6 + seed * 40.0), cos(uTime * 0.5 + seed * 70.0), 0.0);
    float read = smoothstep(-0.25, 0.25, mix(-4.6, 4.6, clamp(uP, 0.0, 1.0)) - c.x);
    // act 1 to 2: rows that failed a check turn pale, drop out and lie in a heap, then go
    float flagged = aMeta.x * ease((uP - 1.15) * 4.0);
    float fall = aMeta.x * ease((uP - 1.4) * 2.4 - seed * 0.6);
    float r1 = fract(seed * 91.7) - 0.5;
    vec3 heap = vec3(r1 * 4.4, -2.95 + fract(seed * 57.3) * 0.5 * (1.0 - 2.0 * abs(r1)), fract(seed * 23.9) - 0.5);
    c = mix(c, heap, fall);
    float gone = aMeta.x * ease((uP - 2.15) * 2.5);
    // act 2 to 3: the rest sort themselves into categories
    float sort = (1.0 - aMeta.x) * ease((uP - 2.0) * 1.6 - seed * 0.6);
    vec3 pos = mix(c, aBin, sort);
    pos.z += sin(sort * 3.14159) * (seed - 0.2) * 2.2;
    // act 3 to 4: one company in ten is held back for testing
    float held = aMeta.y * ease(uP - 3.0);
    float rest = (1.0 - aMeta.y) * ease(uP - 3.0);
    vColor = mix(uPaper * 0.62, uHot, read);
    vColor = mix(vColor, uPaper, max(held, flagged));
    // while the rejects are picked out, the rest step back
    float dim = (1.0 - aMeta.x) * ease((uP - 1.15) * 3.0) * (1.0 - ease((uP - 2.1) * 2.5));
    vAlpha = mix(0.7, 0.9, read) * (1.0 - gone) * (1.0 - rest * 0.5) * (1.0 - dim * 0.6);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (1.0 + seed * 0.5 * (1.0 - sort) + held * 0.5 + flagged * 0.7) / -mv.z;
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.32, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
    #include <colorspace_fragment>
  }
`;

function Field({ data, progress, labels }: { data: RiskFieldData; progress: RefObject<number>; labels: RefObject<HTMLDivElement | null> }) {
  const group = useRef<Group>(null);
  const geometry = useMemo(() => build(data), [data]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uP: { value: 0 },
          uTime: { value: 0 },
          uSize: { value: 30 },
          uPaper: { value: new Color("#f4efe6") },
          uHot: { value: new Color("#f0652a") },
        },
      }),
    [],
  );
  const shown = useRef(0);
  const v = useMemo(() => new Vector3(), []);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const dpr = useThree((s) => s.viewport.dpr);
  const narrow = width < 820;
  const at = useMemo(() => layout(width, height), [width, height]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    shown.current += (progress.current - shown.current) * Math.min(1, dt * 7);
    const p = shown.current;
    const u = (g.children[0] as unknown as { material: ShaderMaterial }).material.uniforms;
    if (u.uP && u.uTime && u.uSize) {
      u.uP.value = p;
      u.uTime.value = s.clock.elapsedTime;
      u.uSize.value = (narrow ? 17 : 27) * dpr * (height / 800);
    }
    const t = ease(Math.min(1, Math.max(0, p - 2)));
    const { cloud, rows: r } = at;
    g.scale.set(mix(cloud.s, r.sx, t), mix(cloud.s, r.sy, t), cloud.s);
    g.position.set(mix(cloud.x, r.x, t), mix(cloud.y, r.y, t), 0);
    // the category names are HTML, placed on the rows they describe
    const rows = data.categories.length;
    placeLabels(labels.current, Math.max(0, Math.min(1, (p - 2.6) * 3)), (i) => {
      v.set(0, ((rows - 1) / 2 - i) * ROW_H, 0);
      g.localToWorld(v).project(s.camera);
      return `translate(${((v.x + 1) / 2) * width}px, ${((1 - v.y) / 2) * height}px) translate(calc(-100% - 10px), -50%)`;
    });
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

/**
 * 12,000 points, one for each risk factor Gemma labelled. The counts are the real ones: the rows that
 * fall are the rows the checks rejected, and each category line has as many points as it has risks.
 */
export default function RiskFieldScene({ data, progress, active }: { data: RiskFieldData; progress: RefObject<number>; active: boolean }) {
  const labels = useRef<HTMLDivElement>(null);
  return (
    <>
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, DIST], fov: FOV }} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: false }}>
        <Field data={data} progress={progress} labels={labels} />
      </Canvas>
      <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden text-xs leading-tight text-on-band opacity-0 md:text-sm">
        {data.categories.map((c) => (
          <span key={c.label} className="absolute left-0 top-0 whitespace-nowrap text-right">
            {c.label} <span className="text-on-band-muted">{c.n.toLocaleString("en-IN")}</span>
          </span>
        ))}
      </div>
    </>
  );
}
