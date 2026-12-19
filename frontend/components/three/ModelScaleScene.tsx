"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Color, EdgesGeometry, IcosahedronGeometry, InstancedMesh, Object3D, QuadraticBezierCurve3, Vector3, type Group } from "three";
import { placeLabels } from "./placeLabels";

export type ScaleModel = { name: string; note: string; billions: number; pos: [number, number, number]; taught: boolean };

const HOT = new Color("#f0652a");
const PAPER = new Color("#f4efe6");
const R_TEACHER = 1.5;

/** Radius from parameter count, so volume is to scale. */
const radius = (b: number, top: number) => R_TEACHER * Math.cbrt(b / top);

function Body({ r, pos, hot, speed }: { r: number; pos: [number, number, number]; hot: boolean; speed: number }) {
  const g = useRef<Group>(null);
  const edges = useMemo(() => new EdgesGeometry(new IcosahedronGeometry(r, r > 1 ? 3 : r > 0.5 ? 2 : 1), 1), [r]);
  useEffect(() => () => edges.dispose(), [edges]);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * speed;
  });
  return (
    <group ref={g} position={pos} rotation={[0.3, 0, 0.1]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={hot ? HOT : PAPER} transparent opacity={hot ? 0.9 : 0.34} toneMapped={false} />
      </lineSegments>
      <mesh>
        <icosahedronGeometry args={[r * 0.97, 3]} />
        <meshBasicMaterial color="#0d0c10" transparent opacity={0.72} />
      </mesh>
    </group>
  );
}

/** Labels travelling from the teacher to the models it taught. */
function Labels({ models, count }: { models: ScaleModel[]; count: number }) {
  const ref = useRef<InstancedMesh>(null);
  const o = useMemo(() => new Object3D(), []);
  const curves = useMemo(() => {
    const from = new Vector3(...(models[0]?.pos ?? [0, 0, 0]));
    return models
      .filter((m) => m.taught)
      .map((m) => {
        const to = new Vector3(...m.pos);
        const mid = from.clone().lerp(to, 0.5).add(new Vector3(0, 0.5, 0.9));
        return new QuadraticBezierCurve3(from, mid, to);
      });
  }, [models]);
  useFrame((s) => {
    const m = ref.current;
    if (!m || !curves.length) return;
    for (let i = 0; i < count; i++) {
      const u = (i / count + s.clock.elapsedTime * 0.08) % 1;
      const c = curves[i % curves.length]?.getPoint(u);
      if (!c) continue;
      const spread = 0.16 * Math.sin(u * Math.PI);
      o.position.set(c.x, c.y + Math.sin(i * 12.9) * spread, c.z + Math.cos(i * 7.3) * spread);
      o.scale.setScalar(0.02 + 0.02 * Math.sin(u * Math.PI));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color={HOT} toneMapped={false} />
    </instancedMesh>
  );
}

function World({ models, tags }: { models: ScaleModel[]; tags: RefObject<HTMLDivElement | null> }) {
  const g = useRef<Group>(null);
  const size = useThree((s) => s.size);
  const v = useMemo(() => new Vector3(), []);
  const top = models[0]?.billions ?? 1;
  useFrame((s) => {
    const o = g.current;
    if (!o) return;
    o.scale.setScalar(Math.min(1, size.width / size.height / 1.15));
    o.rotation.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.1;
    placeLabels(tags.current, 1, (i) => {
      const m = models[i];
      if (!m) return null;
      v.set(m.pos[0], m.pos[1] - radius(m.billions, top) - 0.1, m.pos[2]);
      o.localToWorld(v).project(s.camera);
      return `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, 0)`;
    });
  });
  return (
    <group ref={g}>
      {models.map((m, i) => (
        <Body key={m.name} r={radius(m.billions, top)} pos={m.pos} hot={i > 0} speed={i === 0 ? 0.08 : 0.25} />
      ))}
      <Labels models={models} count={54} />
    </group>
  );
}

/** The teacher and the three fine-tuned models, with volumes in proportion to their parameter counts. */
export default function ModelScaleScene({ models, active }: { models: ScaleModel[]; active: boolean }) {
  const tags = useRef<HTMLDivElement>(null);
  return (
    <>
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 40 }} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }}>
        <World models={models} tags={tags} />
      </Canvas>
      <div ref={tags} className="pointer-events-none absolute inset-0 overflow-hidden text-center text-xs leading-tight text-on-band md:text-sm">
        {models.map((m) => (
          <span key={m.name} className="absolute left-0 top-0 whitespace-nowrap">
            <span className="font-medium">{m.name}</span>
            <span className="block text-on-band-muted">{m.note}</span>
          </span>
        ))}
      </div>
    </>
  );
}
