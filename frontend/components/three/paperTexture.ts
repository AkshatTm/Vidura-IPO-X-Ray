import { CanvasTexture, SRGBColorSpace } from "three";

/** Deterministic pseudo-random so every sheet is different but SSR/CSR and reloads agree. */
export function rng(seed: number): () => number {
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

const INK = "#17161a";
const GREY = "#8f897d";
const FAINT = "#b9b2a3";
const VERM = "#e2591b";

/**
 * A page of an offer document drawn on a canvas: running header, section heading, one or two
 * columns of fine print with a few highlighted lines, a table or a bar chart on some pages, margin
 * notes, a page number and a footer rule. Returns the texture and the places where a risk marker
 * should light up. Nothing on it is legible on purpose.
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

  // paper with a faint vertical gradient and grain
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#f6f1e8");
  base.addColorStop(1, "#efe9dd");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(80,70,50,${0.02 + r() * 0.035})`;
    g.fillRect(r() * W, r() * H, 1.4, 1.4);
  }

  // running header
  g.fillStyle = GREY;
  g.fillRect(96, 54, 190, 8);
  g.fillRect(W - 96 - 120, 54, 120, 8);
  g.fillStyle = FAINT;
  g.fillRect(96, 78, W - 192, 1.5);

  // section heading
  g.fillStyle = INK;
  g.fillRect(96, 128, 330 + r() * 220, 28);
  g.fillStyle = GREY;
  g.fillRect(96, 176, 240, 11);
  g.fillStyle = VERM;
  g.fillRect(96, 206, 54, 4);

  const flags: SheetFlag[] = [];
  const flagAt = new Set<number>([Math.floor(5 + r() * 9), Math.floor(20 + r() * 14)]);
  const twoCol = seed % 2 === 0;
  const chart = seed % 4 === 1;
  const colW = twoCol ? (W - 192 - 40) / 2 : W - 192;
  let line = 0;

  const textColumn = (x: number, yStart: number, yEnd: number, width: number) => {
    let y = yStart;
    while (y < yEnd) {
      const short = r() < 0.12;
      const w = short ? width * (0.3 + r() * 0.35) : width - r() * 22;
      const hi = r() < 0.045;
      if (hi) {
        g.fillStyle = "rgba(226,89,27,0.16)";
        g.fillRect(x - 4, y - 4, w + 8, 17);
      }
      g.fillStyle = r() < 0.06 ? "#2a2830" : GREY;
      g.fillRect(x, y, w, 8.5);
      if (flagAt.has(line)) flags.push({ x: (x + w * 0.28) / W, y: y / H, w: Math.min(w * 0.4, 280) / W });
      y += 23;
      line += 1;
      if (short) y += 20;
    }
  };

  let y = 244;
  if (chart) {
    // bar chart block
    g.strokeStyle = FAINT;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(110, y);
    g.lineTo(110, y + 220);
    g.lineTo(W - 110, y + 220);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const h = 40 + r() * 150;
      g.fillStyle = i === 6 ? VERM : "#6b655a";
      g.fillRect(140 + i * 90, y + 220 - h, 54, h);
    }
    y += 270;
  } else if (seed % 3 === 0) {
    // table
    g.strokeStyle = FAINT;
    g.lineWidth = 2;
    for (let row = 0; row < 7; row++) {
      g.strokeRect(96, y + row * 38, W - 192, 38);
      for (let col = 1; col < 5; col++) {
        g.beginPath();
        g.moveTo(96 + ((W - 192) / 5) * col, y);
        g.lineTo(96 + ((W - 192) / 5) * col, y + 266);
        g.stroke();
      }
      g.fillStyle = row === 0 ? INK : "#6b655a";
      for (let col = 0; col < 5; col++) g.fillRect(110 + ((W - 192) / 5) * col, y + row * 38 + 14, 40 + r() * 70, 9);
    }
    y += 310;
  }

  textColumn(96, y, H - 150, colW);
  if (twoCol) textColumn(96 + colW + 40, 244, H - 150, colW);

  // margin note
  g.fillStyle = "rgba(226,89,27,0.55)";
  g.fillRect(W - 80, 300 + r() * 500, 4, 120);

  // footer
  g.fillStyle = FAINT;
  g.fillRect(96, H - 96, W - 192, 1.5);
  g.fillStyle = GREY;
  g.fillRect(W / 2 - 14, H - 72, 28, 8);

  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, flags };
}

export type CardKind = "ok" | "query" | "bad";

/** A small verdict card for the floating chips around the stack: a mark, a figure and a page. */
export function makeCardTexture(kind: CardKind, label: string, page: string): CanvasTexture {
  const W = 512;
  const H = 200;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("2d canvas unavailable");
  const tone = kind === "ok" ? "#1f8a5b" : kind === "query" ? "#b8890c" : "#c0262d";
  g.fillStyle = "#fbfaf7";
  g.beginPath();
  g.roundRect(4, 4, W - 8, H - 8, 28);
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = "rgba(23,22,26,0.14)";
  g.stroke();
  // mark
  g.fillStyle = tone;
  g.beginPath();
  g.arc(70, H / 2, 34, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#fff";
  g.lineWidth = 7;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  if (kind === "ok") {
    g.moveTo(54, H / 2 + 2);
    g.lineTo(66, H / 2 + 14);
    g.lineTo(88, H / 2 - 12);
  } else if (kind === "bad") {
    g.moveTo(56, H / 2 - 14);
    g.lineTo(84, H / 2 + 14);
    g.moveTo(84, H / 2 - 14);
    g.lineTo(56, H / 2 + 14);
  } else {
    g.moveTo(70, H / 2 - 14);
    g.lineTo(70, H / 2 + 2);
    g.moveTo(70, H / 2 + 14);
    g.lineTo(70, H / 2 + 14.5);
  }
  g.stroke();
  g.fillStyle = "#17161a";
  g.font = "600 44px 'Schibsted Grotesk', system-ui, sans-serif";
  g.textBaseline = "alphabetic";
  g.fillText(label, 130, H / 2 - 2);
  g.fillStyle = "#6b655a";
  g.font = "400 30px 'Schibsted Grotesk', system-ui, sans-serif";
  g.fillText(page, 130, H / 2 + 42);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
