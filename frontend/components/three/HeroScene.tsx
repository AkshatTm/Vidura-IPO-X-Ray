"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, DoubleSide, type Group, type Mesh, type ShaderMaterial } from "three";
import { makePaperTexture } from "./paperTexture";

const SHEET_W = 2.1;
const SHEET_H = SHEET_W * (1448 / 1024);
const VERMILION = new Color("#e2591b");

export type SceneState = { progress: number; pointerX: number; pointerY: number };

function Sheet({ index, count, state }: { index: number; count: number; state: React.RefObject<SceneState> }) {
  const ref = useRef<Group>(null);
  const { texture, flags } = useMemo(() => makePaperTexture(index + 1), [index]);
  const mid = (count - 1) / 2;
  const flagRefs = useRef<(Mesh | null)[]>([]);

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
      <mesh>
        <planeGeometry args={[SHEET_W, SHEET_H]} />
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
