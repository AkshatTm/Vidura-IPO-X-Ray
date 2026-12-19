"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { rng } from "./paperTexture";
import { Color, EdgesGeometry, IcosahedronGeometry, InstancedMesh, Object3D, type Group, type Points } from "three";

export type AmbientVariant = "stream" | "seal" | "horizon";

const VERM = new Color("#e2591b");
const PAPER = new Color("#cfc7b8");

/** Pointer position (-1..1) from the window, because the canvases sit behind the content and get no events. */
function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return p;
}

/** Pages sliding left to right along a wave; they shrink and turn vermilion as they become findings. */
function Stream({ count }: { count: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const seeds = useMemo(() => {
    const rand = rng(77);
    return Array.from({ length: count }, (_, i) => ({ o: i / count, lane: (i * 0.618) % 1, r: rand() }));
  }, [count]);
  useFrame((s) => {
    const m = mesh.current;
    if (!m) return;
    const t = s.clock.elapsedTime * 0.06;
    const c = new Color();
    seeds.forEach((d, i) => {
      const u = (d.o + t) % 1; // 0..1 along the line
      const x = -7 + u * 14;
      const lane = (d.lane - 0.5) * 3.2 * (1 - u * 0.85);
      const y = lane + Math.sin(u * 7 + d.r * 6) * 0.25;
      const size = (1 - u * 0.9) * 0.5 + 0.06;
      dummy.position.set(x, y, (d.r - 0.5) * 2);
      dummy.rotation.set(d.r * 2, u * 6 + d.r, d.r);
      dummy.scale.set(size * 0.72, size, 0.01);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, c.copy(PAPER).lerp(VERM, Math.max(0, (u - 0.45) / 0.55)));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial transparent opacity={0.55} toneMapped={false} />
    </instancedMesh>
  );
}

/** A faceted seal made of lines: the thing Vidura will not turn into advice. Turns slowly, leans to the pointer. */
function Seal() {
  const g = useRef<Group>(null);
  const pointer = usePointer();
  const edges = useMemo(() => new EdgesGeometry(new IcosahedronGeometry(2.4, 1)), []);
  const inner = useMemo(() => new EdgesGeometry(new IcosahedronGeometry(1.45, 0)), []);
  useFrame((s, dt) => {
    const o = g.current;
    if (!o) return;
    o.rotation.y += dt * 0.12;
    o.rotation.x += (pointer.current.y * 0.4 - o.rotation.x) * 0.04;
    o.position.x += (pointer.current.x * 0.3 - o.position.x) * 0.04;
    o.scale.setScalar(1 + Math.sin(s.clock.elapsedTime * 0.8) * 0.015);
  });
  return (
    <group ref={g} position={[3.4, 0, 0]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#f4efe6" transparent opacity={0.32} />
      </lineSegments>
      <lineSegments geometry={inner} rotation={[0.6, 0.3, 0]}>
        <lineBasicMaterial color={VERM} transparent opacity={0.9} />
      </lineSegments>
      <mesh>
        <icosahedronGeometry args={[0.12, 1]} />
        <meshBasicMaterial color={VERM} />
      </mesh>
    </group>
  );
}

/** A field of points rolling like a sea toward a glowing horizon. */
function Horizon({ cols, rows }: { cols: number; rows: number }) {
  const pts = useRef<Points>(null);
  const base = useMemo(() => {
    const a = new Float32Array(cols * rows * 3);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 3;
        a[i] = (c / (cols - 1) - 0.5) * 22;
        a[i + 1] = 0;
        a[i + 2] = -r * 0.55;
      }
    return a;
  }, [cols, rows]);
  const pointer = usePointer();
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const p = pts.current;
    const attr = p?.geometry.attributes.position;
    if (!p || !attr) return;
    const arr = attr.array as Float32Array;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 3;
        const x = base[i] ?? 0;
        const z = base[i + 2] ?? 0;
        arr[i] = x;
        arr[i + 1] = Math.sin(x * 0.55 + t * 0.7) * 0.32 + Math.cos(z * 0.7 + t * 0.5) * 0.28;
        arr[i + 2] = z;
      }
    attr.needsUpdate = true;
    p.rotation.y += (pointer.current.x * 0.12 - p.rotation.y) * 0.03;
  });
  return (
    <points ref={pts} position={[0, -1.6, 1]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[base, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#f4efe6" transparent opacity={0.6} depthWrite={false} sizeAttenuation />
    </points>
  );
}

/** Small decorative scenes that sit behind the last landing sections. One canvas each, paused off-screen by the caller. */
export default function AmbientScene({ variant, active }: { variant: AmbientVariant; active: boolean }) {
  const cam =
    variant === "stream"
      ? { position: [0, 0, 7] as [number, number, number], fov: 45 }
      : variant === "seal"
        ? { position: [0, 0, 8] as [number, number, number], fov: 40 }
        : { position: [0, 1.2, 6] as [number, number, number], fov: 50 };
  return (
    <Canvas dpr={[1, 1.5]} camera={cam} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }} aria-hidden>
      {variant === "stream" && <Stream count={110} />}
      {variant === "seal" && <Seal />}
      {variant === "horizon" && <Horizon cols={64} rows={34} />}
    </Canvas>
  );
}
