"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector2, Vector3, type Group } from "three";
import { rng } from "./paperTexture";

const WALL = 0;
const EMBER = 1;
const TUNNEL = 2;
const SOIL = 3;
const WALKER = 4;
const GROUND = -0.2;
const DEPTH = 1.75;
const FRONT = 1.45; // the cut face, just in front of the house
const WEST = -2.7;
const EAST = 3.5;
const BORE = 0.17; // half the width of the tunnel
/** The way out, as corners on the cut face: under the floor, down, along, and up beyond the wall. */
const PATH: [number, number][] = [[0, GROUND], [0, -1.35], [2.5, -1.35], [3.05, GROUND]];
const HALF = 2.3; // half the width of the house

const LEGS = PATH.slice(1).map(([x, y], i) => Math.hypot(x - PATH[i]![0], y - PATH[i]![1]));
const LENGTH = LEGS.reduce((a, b) => a + b, 0);

/** Position and normal on the tunnel's centre line, for t from 0 to 1. */
function onPath(t: number): [number, number, number, number] {
  let d = t * LENGTH;
  let i = 0;
  while (i < LEGS.length - 1 && d > LEGS[i]!) d -= LEGS[i++]!;
  const [ax, ay] = PATH[i]!;
  const [bx, by] = PATH[i + 1]!;
  const ux = (bx - ax) / LEGS[i]!;
  const uy = (by - ay) / LEGS[i]!;
  return [ax + ux * d, ay + uy * d, -uy, ux];
}

/** Distance from a point on the cut face to the tunnel's centre line. */
function toTunnel(x: number, y: number): number {
  let best = Infinity;
  LEGS.forEach((len, i) => {
    const [ax, ay] = PATH[i]!;
    const [bx, by] = PATH[i + 1]!;
    const k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (len * len)));
    best = Math.min(best, Math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay)));
  });
  return best;
}

/** Points for the house of lac: its pale surface, the fuel inside the walls, and the earth and tunnel below. */
function build(): BufferGeometry {
  const rand = rng(17);
  const pos: number[] = [];
  const kind: number[] = [];
  const seed: number[] = [];
  const put = (x: number, y: number, z: number, k: number) => {
    pos.push(x, y, z);
    kind.push(k);
    seed.push(rand());
  };
  /** Points on the edges and faces of a box, plus the fuel behind its faces. */
  const box = (cx: number, y0: number, w: number, h: number, d: number, n: number, taper = 0) => {
    for (let i = 0; i < n; i++) {
      const v = i % 3 === 0 ? (rand() < 0.5 ? 0 : 1) : rand();
      const side = Math.floor(rand() * 4);
      const u = i % 3 === 1 ? (rand() < 0.5 ? -0.5 : 0.5) : rand() - 0.5;
      const s = 1 - taper * v;
      const x = side < 2 ? u * w : (side === 2 ? -0.5 : 0.5) * w;
      const z = side < 2 ? (side === 0 ? -0.5 : 0.5) * d : u * d;
      put(cx + x * s, y0 + v * h, z * s, WALL);
      if (i % 2) put(cx + x * s * (0.5 + rand() * 0.44), y0 + rand() * h * 0.94, z * s * (0.5 + rand() * 0.44), EMBER);
    }
  };
  box(0, -0.2, 4.6, 0.2, 2.6, 1500);
  box(0, 0, 4.2, 0.14, 2.3, 800);
  for (let i = 0; i < 7; i++) {
    for (const z of [-0.95, 0.95]) {
      for (let j = 0; j < 130; j++) {
        const a = rand() * Math.PI * 2;
        const y = rand();
        const r = y < 0.07 || y > 0.93 ? 0.13 : 0.075;
        put(-1.8 + i * 0.6 + Math.cos(a) * r, 0.14 + y * 1.1, z + Math.sin(a) * r, WALL);
      }
    }
  }
  box(0, 0.14, 2.9, 1.1, 1.3, 1300);
  box(0, 1.24, 4.3, 0.16, 2.4, 1100);
  box(0, 1.4, 3.3, 0.42, 1.8, 1100, 0.2);
  box(0, 1.82, 2.2, 0.36, 1.3, 800, 0.2);
  box(0, 2.18, 1.25, 0.5, 0.9, 700, 0.55);
  for (const x of [-1.75, 1.75]) box(x, 1.4, 0.55, 0.62, 0.55, 420, 0.7); // side towers
  for (let i = 0; i < 90; i++) put(0, 2.68 + rand() * 0.34, 0, WALL); // finial
  // the ground, cut open at the front like an architect's section drawing
  const soil = (x: number, y: number, z: number) => {
    if (z < FRONT - 0.01 || toTunnel(x, y) > BORE + 0.05) put(x, y, z, SOIL);
  };
  for (let i = 0; i < 3600; i++) soil(EAST - rand() * (EAST - WEST), GROUND - rand() ** 1.3 * DEPTH, FRONT); // cut face
  for (let i = 0; i < 900; i++) soil(EAST, GROUND - rand() ** 1.3 * DEPTH, FRONT - rand() * 2 * FRONT); // side face
  for (let i = 0; i < 900; i++) soil(EAST - rand() * (EAST - WEST), GROUND, FRONT - rand() * 2 * FRONT); // surface
  for (let layer = 1; layer < 4; layer++) {
    for (let i = 0; i < 420; i++) {
      const x = WEST + (i / 420) * (EAST - WEST);
      soil(x, GROUND - layer * 0.46 + Math.sin(x * 1.7 + layer * 2) * 0.05, FRONT);
    }
  }
  for (let i = 0; i < 1300; i++) {
    const x = WEST + (i / 1300) * (EAST - WEST);
    if (toTunnel(x, GROUND) > BORE) put(x, GROUND, FRONT, WALL); // the line of the ground
  }
  // the tunnel walls: a shaft under the floor, a level run through the soil, a climb out past the house
  for (let i = 0; i < 2600; i++) {
    const t = rand();
    const [x, y, nx, ny] = onPath(t);
    const side = rand() < 0.5 ? -BORE : BORE;
    if (y + ny * side > GROUND + 0.02) continue;
    put(x + nx * side, y + ny * side, FRONT - rand() ** 3 * 0.3, TUNNEL);
    seed[seed.length - 1] = t;
  }
  // five brothers and their mother
  for (let i = 0; i < 6; i++) {
    put(0, 0, FRONT, WALKER);
    seed[seed.length - 1] = i;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("kind", new BufferAttribute(new Float32Array(kind), 1));
  g.setAttribute("seed", new BufferAttribute(new Float32Array(seed), 1));
  return g;
}

const VERT = /* glsl */ `
  attribute float kind;
  attribute float seed;
  uniform float uTime, uScan, uPx;
  uniform vec3 uPaper, uHot;
  uniform vec2 uPath[4];
  uniform vec3 uLegs;
  varying vec3 vCol;
  varying float vA;
  void main() {
    vec3 p = position;
    float head = fract(uTime * 0.07) * 1.5; // how far the first person has got
    // how strongly the light is on this slice of the house
    float lit = 1.0 - smoothstep(0.0, 0.95, abs(p.x - uScan));
    float size = 2.0;
    if (kind < 0.5) {
      vCol = mix(uPaper, uHot, lit * 0.35);
      vA = mix(0.62, 0.22, lit);
    } else if (kind < 1.5) {
      p.y += lit * 0.05 * sin(uTime * 2.0 + seed * 30.0);
      vCol = uHot;
      vA = lit * (0.7 + 0.3 * sin(uTime * 3.0 + seed * 40.0));
      size = 2.9;
    } else if (kind < 2.5) {
      // the walls light up around the people inside
      float near = 1.0 - smoothstep(0.0, 0.17, abs(seed - head + 0.11));
      vCol = mix(uPaper, uHot, near);
      vA = 0.75 + 0.25 * near;
      size = 2.2;
    } else if (kind < 3.5) {
      vCol = uPaper;
      vA = 0.2;
      size = 1.8;
    } else {
      float t = head - seed * 0.045;
      float d = clamp(t, 0.0, 1.0) * (uLegs.x + uLegs.y + uLegs.z);
      vec2 at = d < uLegs.x ? mix(uPath[0], uPath[1], d / uLegs.x)
        : d < uLegs.x + uLegs.y ? mix(uPath[1], uPath[2], (d - uLegs.x) / uLegs.y)
        : mix(uPath[2], uPath[3], (d - uLegs.x - uLegs.y) / uLegs.z);
      p = vec3(at, p.z);
      vCol = mix(uPaper, uHot, 0.45);
      vA = step(0.0, t) * (1.0 - smoothstep(0.97, 1.0, t));
      size = 7.0;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * uPx * (8.0 / -mv.z);
  }
`;
const FRAG = /* glsl */ `
  varying vec3 vCol;
  varying float vA;
  void main() {
    if (vA < 0.02 || length(gl_PointCoord - 0.5) > 0.5) discard;
    gl_FragColor = vec4(vCol, vA);
    #include <colorspace_fragment>
  }
`;

function House() {
  const g = useRef<Group>(null);
  const mat = useRef<ShaderMaterial>(null);
  const pointed = useRef(false);
  const gl = useThree((s) => s.gl);
  const geo = useMemo(() => build(), []);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uScan: { value: -HALF }, uPx: { value: 1 }, uPaper: { value: new Color("#f4efe6") }, uHot: { value: new Color("#f0652a") }, uPath: { value: PATH.map(([x, y]) => new Vector2(x, y)) }, uLegs: { value: new Vector3(...LEGS) } }),
    [],
  );
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => {
    const el = gl.domElement;
    const on = (e: PointerEvent) => {
      pointed.current = e.pointerType === "mouse";
    };
    const off = () => {
      pointed.current = false;
    };
    el.addEventListener("pointermove", on);
    el.addEventListener("pointerleave", off);
    return () => {
      el.removeEventListener("pointermove", on);
      el.removeEventListener("pointerleave", off);
    };
  }, [gl]);
  useFrame((s, dt) => {
    const u = mat.current?.uniforms as typeof uniforms | undefined;
    if (!g.current || !u) return;
    const time = s.clock.elapsedTime;
    const fit = Math.min(1, s.size.width / s.size.height / 1.42);
    g.current.scale.setScalar(fit);
    g.current.rotation.y = -0.32 + Math.sin(time * 0.18) * 0.13;
    // the light follows the mouse, and sweeps by itself otherwise
    const target = pointed.current ? s.pointer.x * HALF * 1.3 : Math.sin(time * 0.5) * HALF;
    u.uScan.value += (target - u.uScan.value) * Math.min(1, dt * 4);
    u.uTime.value = time;
    u.uPx.value = s.viewport.dpr * Math.max(0.62, fit);
  });
  return (
    <group ref={g} rotation={[0.16, -0.32, 0]}>
      <points geometry={geo} position={[-0.4, -0.42, 0]} frustumCulled={false}>
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={VERT} fragmentShader={FRAG} transparent depthWrite={false} />
      </points>
    </group>
  );
}

/** The house of lac on a block of earth cut open at the front. A light shows what the walls are made of; six people leave through the tunnel below. */
export default function LacHouseScene({ active }: { active: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.25, 8], fov: 38 }} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }}>
      <House />
    </Canvas>
  );
}
