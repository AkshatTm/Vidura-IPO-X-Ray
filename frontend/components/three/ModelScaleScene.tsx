"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Color, EdgesGeometry, IcosahedronGeometry, InstancedMesh, Object3D, QuadraticBezierCurve3, Vector3, type Group } from "three";
import { placeCard, placeLabels } from "./placeLabels";

export type ScaleModel = { name: string; note: string; billions: number; pos: [number, number, number]; taught: boolean };

const HOT = new Color("#f0652a");
const PAPER = new Color("#f4efe6");
const R_TEACHER = 1.5;

/** Radius from parameter count, so volume is to scale. */
const radius = (b: number, top: number) => R_TEACHER * Math.cbrt(b / top);

type Pick = (i: number | null) => void;
type BodyProps = {
  r: number;
  pos: [number, number, number];
  hot: boolean;
  speed: number;
  state: "on" | "dim" | "rest";
  onOver: (on: boolean) => void;
  onTap: () => void;
};

function Body({ r, pos, hot, speed, state, onOver, onTap }: BodyProps) {
  const g = useRef<Group>(null);
  const rest = hot ? 0.9 : 0.34;
  const opacity = state === "on" ? 1 : state === "dim" ? rest * 0.4 : rest;
  const edges = useMemo(() => new EdgesGeometry(new IcosahedronGeometry(r, r > 1 ? 3 : r > 0.5 ? 2 : 1), 1), [r]);
  useEffect(() => () => edges.dispose(), [edges]);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * speed * (state === "on" ? 3 : 1);
  });
  return (
    <group ref={g} position={pos} rotation={[0.3, 0, 0.1]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={hot ? HOT : PAPER} transparent opacity={opacity} toneMapped={false} />
      </lineSegments>
      <mesh>
        <icosahedronGeometry args={[r * 0.97, 3]} />
        <meshBasicMaterial color="#0d0c10" transparent opacity={0.72} />
      </mesh>
      {/* a larger invisible target, so the small models are easy to point at */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType === "mouse") onOver(true);
        }}
        onPointerOut={(e) => {
          if (e.pointerType === "mouse") onOver(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
      >
        <sphereGeometry args={[Math.max(r, 0.44), 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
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

type Props = { models: ScaleModel[]; picked: number | null; onPick: Pick; card: RefObject<HTMLDivElement | null> };

function World({ models, tags, picked, onPick, card }: Props & { tags: RefObject<HTMLDivElement | null> }) {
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
    const m = picked === null ? undefined : models[picked];
    if (!m) return;
    v.set(...m.pos);
    o.localToWorld(v).project(s.camera);
    const gap = ((radius(m.billions, top) * o.scale.x) / s.viewport.height) * size.height + 18; // clear of the sphere
    placeCard(card.current, ((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height, Math.max(gap, 92), size); // and of its label
  });
  return (
    <group ref={g}>
      {models.map((m, i) => (
        <Body
          key={m.name}
          r={radius(m.billions, top)}
          pos={m.pos}
          hot={i > 0}
          speed={i === 0 ? 0.08 : 0.25}
          state={picked === null ? "rest" : picked === i ? "on" : "dim"}
          onOver={(on) => onPick(on ? i : null)}
          onTap={() => onPick(i)}
        />
      ))}
      <Labels models={models} count={54} />
    </group>
  );
}

/** The teacher and the three fine-tuned models, with volumes in proportion to their parameter counts. */
export default function ModelScaleScene({ models, active, picked, onPick, card }: Props & { active: boolean }) {
  const tags = useRef<HTMLDivElement>(null);
  return (
    <>
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 40 }} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }} onPointerMissed={() => onPick(null)}>
        <World models={models} tags={tags} picked={picked} onPick={onPick} card={card} />
      </Canvas>
      <div ref={tags} className="pointer-events-none absolute inset-0 overflow-hidden text-center text-xs leading-tight text-on-band md:text-sm">
        {models.map((m, i) => (
          <button
            key={m.name}
            type="button"
            aria-expanded={picked === i}
            onFocus={() => onPick(i)}
            onBlur={() => onPick(null)}
            onClick={() => onPick(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && onPick(i)}
            className="pointer-events-auto absolute left-0 top-0 min-h-11 whitespace-nowrap rounded px-1 leading-tight"
          >
            <span className="font-medium">{m.name}</span>
            <span className="block text-on-band-muted">{m.note}</span>
          </button>
        ))}
      </div>
    </>
  );
}
