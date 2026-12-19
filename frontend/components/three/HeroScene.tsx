"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, Color, DoubleSide, PlaneGeometry, type Group, type Mesh, type ShaderMaterial } from "three";
import { makeCardTexture, makePaperTexture, rng, type CardKind } from "./paperTexture";

const SHEET_W = 2.1;
const SHEET_H = SHEET_W * (1448 / 1024);
const VERMILION = new Color("#e2591b");

export type SceneState = { progress: number; pointerX: number; pointerY: number };

/** A page with a slight curl, so the light-less flat texture still reads as paper. */
function curledPlane(seed: number): PlaneGeometry {
  const geo = new PlaneGeometry(SHEET_W, SHEET_H, 18, 26);
  const pos = geo.attributes.position as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / SHEET_W;
    const y = pos.getY(i) / SHEET_H;
    pos.setZ(i, Math.sin((y + seed * 0.37) * 3.1) * 0.035 + x * x * 0.05 * (seed % 2 ? 1 : -1));
  }
  geo.computeVertexNormals();
  return geo;
}

function Sheet({ index, count, state }: { index: number; count: number; state: React.RefObject<SceneState> }) {
  const ref = useRef<Group>(null);
  const { texture, flags } = useMemo(() => makePaperTexture(index + 1), [index]);
  const mid = (count - 1) / 2;
  const flagRefs = useRef<(Mesh | null)[]>([]);
  const geometry = useMemo(() => curledPlane(index), [index]);

  useFrame((s) => {
    const g = ref.current;
    if (!g) return;
    const p = state.current.progress; // 0 = stacked, 1 = fully fanned out
    const k = index - mid;
    const t = s.clock.elapsedTime;
    const gap = 0.5 + p * 0.7;
    g.position.z = -k * gap;
    g.position.y = k * 0.07 * (0.6 + p) + Math.sin(t * 0.6 + index) * 0.012;
    g.rotation.z = k * 0.02 * (1 + p * 2);
    // light up the risk markers when the scan line (world y) has passed them
    const scanY = Math.sin(t * 0.55) * (SHEET_H / 2);
    flagRefs.current.forEach((m, i) => {
      const f = flags[i];
      if (!m || !f) return;
      const fy = (0.5 - f.y) * SHEET_H;
      const lit = scanY < fy + 0.05 ? 1 : 0;
      const cur = m.scale.x;
      m.scale.x += (lit - cur) * 0.12;
      m.scale.y = m.scale.x;
      (m.material as { opacity: number }).opacity = m.scale.x * 0.95;
    });
  });

  return (
    <group ref={ref}>
      <mesh position={[0.06, -0.05, -0.02]}>
        <planeGeometry args={[SHEET_W * 1.02, SHEET_H * 1.01]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial map={texture} side={DoubleSide} toneMapped={false} />
      </mesh>
      {flags.map((f, i) => (
        <mesh
          key={i}
          ref={(m) => {
            flagRefs.current[i] = m;
          }}
          position={[(f.x + f.w / 2 - 0.5) * SHEET_W, (0.5 - f.y) * SHEET_H - 0.012, 0.004]}
          scale={[0, 0, 1]}
        >
          <planeGeometry args={[f.w * SHEET_W * 1.1, 0.07]} />
          <meshBasicMaterial color={VERMILION} transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

const SCAN_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uColor;
  void main() {
    float d = abs(vUv.y - 0.5) * 2.0;
    float core = smoothstep(0.08, 0.0, d);
    float halo = smoothstep(1.0, 0.0, d) * 0.35;
    gl_FragColor = vec4(uColor, core + halo);
  }
`;

function ScanLine() {
  const ref = useRef<Mesh>(null);
  const mat = useRef<ShaderMaterial>(null);
  useFrame((s) => {
    if (ref.current) ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.55) * (SHEET_H / 2);
  });
  return (
    <mesh ref={ref} position={[0, 0, 0.9]}>
      <planeGeometry args={[SHEET_W * 2.6, 0.5]} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        uniforms={{ uColor: { value: VERMILION } }}
        vertexShader={"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"}
        fragmentShader={SCAN_FRAG}
      />
    </mesh>
  );
}

const CARDS: { kind: CardKind; label: string; page: string; pos: [number, number, number]; speed: number }[] = [
  { kind: "ok", label: "Matches", page: "p. 142", pos: [-2.2, 1.7, 1.6], speed: 0.8 },
  { kind: "query", label: "Couldn't check", page: "p. 61", pos: [2.35, -0.2, 2.0], speed: 1.05 },
  { kind: "bad", label: "Doesn't match", page: "p. 207", pos: [-1.9, -2.0, 2.3], speed: 0.9 },
  { kind: "ok", label: "Matches", page: "p. 18", pos: [2.0, 2.3, 1.2], speed: 1.2 },
];

/** Verdict chips that drift in front of the pages, each a different depth so the pointer parallax separates them. */
function Cards() {
  const group = useRef<Group>(null);
  const textures = useMemo(() => CARDS.map((c) => makeCardTexture(c.kind, c.label, c.page)), []);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    group.current?.children.forEach((m, i) => {
      const c = CARDS[i];
      if (!c) return;
      m.position.y = c.pos[1] + Math.sin(t * c.speed + i * 1.7) * 0.12;
      m.position.x = c.pos[0] + Math.cos(t * c.speed * 0.7 + i) * 0.06;
      m.rotation.z = Math.sin(t * 0.5 + i) * 0.04;
    });
  });
  return (
    <group ref={group}>
      {CARDS.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <planeGeometry args={[1.35, 0.527]} />
          <meshBasicMaterial map={textures[i]} transparent toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Dust drifting through the scene; a few motes are vermilion. */
function Dust({ count }: { count: number }) {
  const ref = useRef<Group>(null);
  const { positions, colors } = useMemo(() => {
    const rand = rng(4242);
    const p = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (rand() - 0.5) * 12;
      p[i * 3 + 1] = (rand() - 0.5) * 8;
      p[i * 3 + 2] = (rand() - 0.5) * 9;
      const hot = rand() < 0.12;
      col[i * 3] = hot ? 0.89 : 0.85;
      col[i * 3 + 1] = hot ? 0.35 : 0.82;
      col[i * 3 + 2] = hot ? 0.11 : 0.78;
    }
    return { positions: p, colors: col };
  }, [count]);
  useFrame((s) => {
    if (ref.current) {
      ref.current.rotation.y = s.clock.elapsedTime * 0.02;
      ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.15;
    }
  });
  return (
    <group ref={ref}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.035} vertexColors transparent opacity={0.55} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

/** Two thin vermilion rings circling the stack, like a lens reading the document. */
function Rings() {
  const a = useRef<Mesh>(null);
  const b = useRef<Mesh>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (a.current) a.current.rotation.z = t * 0.12;
    if (b.current) b.current.rotation.z = -t * 0.08;
  });
  return (
    <group position={[0, 0, -0.4]} rotation={[0.1, 0, 0]}>
      <mesh ref={a}>
        <ringGeometry args={[3.55, 3.57, 128]} />
        <meshBasicMaterial color={VERMILION} transparent opacity={0.55} side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh ref={b}>
        <ringGeometry args={[3.95, 3.96, 128, 1, 0, Math.PI * 1.35]} />
        <meshBasicMaterial color="#f4efe6" transparent opacity={0.3} side={DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stack({ count, state, narrow }: { count: number; state: React.RefObject<SceneState>; narrow: boolean }) {
  const root = useRef<Group>(null);
  useFrame(() => {
    const g = root.current;
    if (!g) return;
    const { progress, pointerX, pointerY } = state.current;
    const ty = -0.62 + pointerX * 0.25 + progress * 0.6;
    const tx = 0.12 + pointerY * -0.12 + progress * 0.25;
    g.rotation.y += (ty - g.rotation.y) * 0.06;
    g.rotation.x += (tx - g.rotation.x) * 0.06;
  });
  return (
    <group ref={root} position={[narrow ? 0 : 1.1, -0.15, 0]} scale={narrow ? 0.9 : 1}>
      {Array.from({ length: count }, (_, i) => (
        <Sheet key={i} index={i} count={count} state={state} />
      ))}
      <ScanLine />
      <Rings />
      <Cards />
      <Dust count={narrow ? 160 : 420} />
    </group>
  );
}

/** The hero scene: a prospectus as a fan of pages with a vermilion scan line reading through it. */
export default function HeroScene({ state, count }: { state: React.RefObject<SceneState>; count: number }) {
  const narrow = count < 9;
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, narrow ? 13 : 11], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Stack count={count} state={state} narrow={narrow} />
    </Canvas>
  );
}
