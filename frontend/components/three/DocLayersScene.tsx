"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { DoubleSide, type Group, type Mesh, type MeshBasicMaterial } from "three";
import { LAYER_H, LAYER_W, LAYERS, layerTexture } from "./layerTextures";

const W = 2.5;
const H = (W * LAYER_H) / LAYER_W;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

function Layers({ progress }: { progress: RefObject<number> }) {
  const group = useRef<Group>(null);
  const textures = useMemo(() => Array.from({ length: LAYERS }, (_, i) => layerTexture(i)), []);
  const shown = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const narrow = useThree((s) => s.size.width < 820);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    shown.current += (progress.current - shown.current) * Math.min(1, dt * 6);
    // step k lifts layer k + 1 off the page
    const p = shown.current + 1;
    const open = clamp(p - 0.5);
    g.rotation.y = -0.62 * open - 0.1 + pointer.current.x * 0.07;
    g.rotation.x = 0.16 * open + pointer.current.y * 0.04;
    g.position.y = (narrow ? 0.95 : 0) + Math.sin(s.clock.elapsedTime * 0.5) * 0.03;
    g.position.x = narrow ? 0 : 1.9 - Math.max(0, p - 2) * 0.12;
    g.scale.setScalar(narrow ? 0.56 : 1);
    g.children.forEach((child, i) => {
      const lift = i === 0 ? 1 : clamp(p - i + 1);
      const e = lift * lift * (3 - 2 * lift);
      const behind = Math.max(0, p - i);
      child.position.z = i === 0 ? -behind * 0.3 : e * 0.5 - behind * 0.3 + i * 0.01;
      child.position.x = -behind * 0.1;
      const m = (child as Mesh).material as MeshBasicMaterial;
      const fade = i === 0 ? 1 - clamp(p / 5) * 0.55 : e * (1 - clamp(behind / 3) * 0.75);
      m.opacity = fade;
      child.visible = fade > 0.01;
    });
  });

  return (
    <group ref={group}>
      {textures.map((t, i) => (
        <mesh key={i} renderOrder={i}>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial map={t} transparent depthWrite={false} side={DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** A filing that comes apart: each pipeline stage lifts its own layer off the same printed page. */
export default function DocLayersScene({ progress, active }: { progress: RefObject<number>; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7.2], fov: 40 }} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }}>
      <Layers progress={progress} />
    </Canvas>
  );
}
