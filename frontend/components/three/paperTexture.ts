import { CanvasTexture, SRGBColorSpace } from "three";

/** Deterministic pseudo-random so every sheet is different but SSR/CSR and reloads agree. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type SheetFlag = { x: number; y: number; w: number };

/**
 * A page of dense, unreadable fine print drawn on a canvas: a heading, columns of text lines, and
 * on some pages a table. Returns the texture and the places where a risk marker should light up.
 */
export function makePaperTexture(seed: number): { texture: CanvasTexture; flags: SheetFlag[] } {
  const W = 1024;
  const H = 1448;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("2d canvas unavailable");
  const r = rng(seed * 7919 + 13);
  g.fillStyle = "#f4efe6";
  g.fillRect(0, 0, W, H);

  // heading block
  g.fillStyle = "#17161a";
  g.fillRect(96, 110, 360 + r() * 180, 26);
  g.fillStyle = "#8d877b";
  g.fillRect(96, 156, 220, 12);

  const flags: SheetFlag[] = [];
  const flagAt = new Set<number>([Math.floor(6 + r() * 10), Math.floor(22 + r() * 12)]);
  let y = 230;
  let line = 0;
  while (y < H - 120) {
    const table = line === 14 && seed % 3 === 0;
    if (table) {
      g.strokeStyle = "#b9b2a3";
      g.lineWidth = 2;
      for (let row = 0; row < 6; row++) {
        g.strokeRect(96, y + row * 38, W - 192, 38);
        for (let col = 1; col < 4; col++) {
          g.beginPath();
          g.moveTo(96 + ((W - 192) / 4) * col, y);
          g.lineTo(96 + ((W - 192) / 4) * col, y + 228);
          g.stroke();
        }
        g.fillStyle = "#6b655a";
        for (let col = 0; col < 4; col++) g.fillRect(112 + ((W - 192) / 4) * col, y + row * 38 + 13, 60 + r() * 60, 10);
      }
      y += 276;
      line += 6;
      continue;
    }
    const w = r() < 0.12 ? (W - 192) * (0.35 + r() * 0.3) : W - 192 - r() * 24;
    g.fillStyle = r() < 0.06 ? "#2a2830" : "#8f897d";
    g.fillRect(96, y, w, 9);
    if (flagAt.has(line)) flags.push({ x: (96 + w * 0.3) / W, y: y / H, w: Math.min(w * 0.38, 300) / W });
    y += 24;
    line += 1;
    if (r() < 0.07) y += 22;
  }
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, flags };
}
