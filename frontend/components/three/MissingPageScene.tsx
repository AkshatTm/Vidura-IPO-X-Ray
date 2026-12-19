"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, DoubleSide, SRGBColorSpace, type Group } from "three";
import { rng } from "./paperTexture";

const W = 512;
const H = 724;
const SLOTS = [-4, -3, -2, -1, 0, 1, 2, 3, 4]; // pages 400 to 408; slot 0 is 404

/** One page of fine print with its number at the foot, or the empty outline of the missing one. */
function pageTexture(slot: number, font: string): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("2d canvas unavailable");
  const number = String(404 + slot);
  g.textAlign = "center";
  if (slot === 0) {
    g.strokeStyle = g.fillStyle = "#f0652a";
    g.lineWidth = 6;
    g.setLineDash([26, 18]);
    g.strokeRect(8, 8, W - 16, H - 16);
    g.font = `600 190px ${font}`;
    g.fillText(number, W / 2, H / 2 + 66);
  } else {
    const rand = rng(404 + slot);
    g.fillStyle = "#f4efe6";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#17161a";
    g.fillRect(48, 56, 150 + rand() * 170, 16);
    for (let y = 108; y < H - 130; y += 19) {
      if (rand() < 0.09) continue;
      const hot = rand() < 0.05;
      const w = (W - 96) * (rand() < 0.16 ? 0.35 + rand() * 0.4 : 0.94 + rand() * 0.06);
      if (hot) {
        g.fillStyle = "rgba(226, 89, 27, 0.28)";
        g.fillRect(44, y - 5, w + 8, 16);
      }
      g.fillStyle = hot ? "#17161a" : "#a39c8e";
      g.fillRect(48, y, w, 6);
    }
    g.fillStyle = "#17161a";
    g.font = `600 58px ${font}`;
    g.fillText(number, W / 2, H - 40);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const ease = (t: number) => 1 - (1 - t) ** 4;

function Pages() {
  const row = useRef<Group>(null);
  const born = useRef<number | null>(null);
  const size = useThree((s) => s.size);
  const pages = useMemo(() => {
    const font = getComputedStyle(document.body).fontFamily;
    return SLOTS.map((slot) => ({ slot, map: pageTexture(slot, font) }));
  }, []);
  useEffect(() => () => pages.forEach((p) => p.map.dispose()), [pages]);
  useFrame((s, dt) => {
    const g = row.current;
    if (!g) return;
    born.current ??= s.clock.elapsedTime;
    const age = s.clock.elapsedTime - born.current;
    g.rotation.y += (s.pointer.x * 0.16 - g.rotation.y) * Math.min(1, dt * 3);
    g.rotation.x += (-s.pointer.y * 0.06 - g.rotation.x) * Math.min(1, dt * 3);
    g.children.forEach((page, i) => {
      const slot = SLOTS[i]!;
      const side = Math.sign(slot);
      // the pages riffle in from the right, one after another, and stop beside the gap
      const k = ease(Math.min(1, Math.max(0, (age - i * 0.07) / 0.9)));
      page.position.x = slot * 0.92 + side * 0.72 + (1 - k) * 7;
      page.position.y = Math.sin(s.clock.elapsedTime * 0.7 + i * 0.8) * 0.025;
      page.position.z = slot === 0 ? 0.35 : -Math.abs(slot) * 0.16;
      page.rotation.y = side * -0.62 - (1 - k) * 1.2;
    });
  });
  return (
    <group ref={row} scale={Math.min(1, Math.max(0.72, size.width / size.height / 1.6))}>
      {pages.map(({ slot, map }) => (
        <mesh key={slot} renderOrder={slot === 0 ? 1 : 0}>
          <planeGeometry args={[1.7, (1.7 * H) / W]} />
          <meshBasicMaterial map={map} side={DoubleSide} transparent={slot === 0} color={slot === 0 ? "#ffffff" : shade(slot)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Pages further from the gap sit in more shade. */
const shade = (slot: number) => ["#ffffff", "#f2eee8", "#bdb9b3", "#85827d", "#54524f"][Math.abs(slot)]!;

/** Pages 400 to 408 of a filing standing in a row, with an empty outline where 404 should be. */
export default function MissingPageScene({ active }: { active: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.1, 5.6], fov: 34 }} frameloop={active ? "always" : "never"} gl={{ alpha: true, antialias: true }}>
      <Pages />
    </Canvas>
  );
}
