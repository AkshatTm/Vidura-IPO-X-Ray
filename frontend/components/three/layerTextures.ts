import { CanvasTexture, SRGBColorSpace } from "three";
import { rng } from "./paperTexture";

export const LAYER_W = 768;
export const LAYER_H = 1086;

const VERM = "#e2591b";
const INK = "#1a181d";
const IVORY = "#f4efe6";

type Word = { x: number; y: number; w: number };
type Block = { y: number; h: number; kind: "title" | "text" | "table" };

/** One page layout shared by every layer, so the boxes of one sit on the words of another. */
function layout(): { words: Word[]; blocks: Block[] } {
  const rand = rng(41);
  const words: Word[] = [];
  const blocks: Block[] = [];
  let y = 92;
  const para = (lines: number, title = false) => {
    blocks.push({ y: y - 14, h: lines * 26 + 14, kind: title ? "title" : "text" });
    for (let l = 0; l < lines; l++) {
      let x = 74;
      const end = title ? 430 : l === lines - 1 ? 420 : 694;
      while (x < end - 30) {
        const w = Math.min(26 + rand() * 74, end - x);
        words.push({ x, y, w });
        x += w + 11;
      }
      y += 26;
    }
    y += 26;
  };
  para(1, true);
  para(5);
  para(4);
  para(1, true);
  blocks.push({ y: y - 14, h: 6 * 38 + 12, kind: "table" });
  for (let r = 0; r < 6; r++) {
    words.push({ x: 90, y: y + 4, w: 130 + rand() * 120 });
    for (let c = 0; c < 3; c++) words.push({ x: 408 + c * 100, y: y + 4, w: 46 + rand() * 24 });
    y += 38;
  }
  y += 34;
  para(1, true);
  para(5);
  para(4);
  return { words, blocks };
}

const PAGE = layout();

function canvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = LAYER_W;
  c.height = LAYER_H;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas is not available");
  return [c, g];
}

function finish(c: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const draw: ((g: CanvasRenderingContext2D) => void)[] = [
  // 0: the printed page
  (g) => {
    g.fillStyle = IVORY;
    g.fillRect(0, 0, LAYER_W, LAYER_H);
    g.fillStyle = INK;
    for (const w of PAGE.words) g.fillRect(w.x, w.y - 5, w.w, 9);
  },
  // 1: a box round every word
  (g) => {
    g.strokeStyle = IVORY;
    g.lineWidth = 2;
    for (const w of PAGE.words) g.strokeRect(w.x - 3, w.y - 10, w.w + 6, 20);
  },
  // 2: chapters and tables
  (g) => {
    g.lineWidth = 4;
    for (const b of PAGE.blocks) {
      g.strokeStyle = b.kind === "title" ? VERM : IVORY;
      g.fillStyle = b.kind === "title" ? "rgba(226,89,27,0.35)" : "rgba(244,239,230,0.1)";
      g.fillRect(56, b.y, 656, b.h);
      g.strokeRect(56, b.y, 656, b.h);
    }
  },
  // 3: the facts that were picked out
  (g) => {
    g.fillStyle = VERM;
    PAGE.words.forEach((w, i) => {
      if (w.x > 400 && w.x < 660 && w.w < 72 && w.y > 430 && w.y < 760) g.fillRect(w.x - 8, w.y - 14, w.w + 16, 28);
      else if (i % 23 === 5) g.fillRect(w.x - 8, w.y - 14, w.w + 16, 28);
    });
  },
  // 4: the risks, each with a category mark and a seriousness band
  (g) => {
    for (let i = 0; i < 9; i++) {
      const y = 80 + i * 106;
      g.fillStyle = "rgba(244,239,230,0.12)";
      g.fillRect(56, y, 656, 84);
      g.fillStyle = VERM;
      g.fillRect(56, y, 10, 84);
      g.fillStyle = IVORY;
      g.fillRect(92, y + 22, 300 + ((i * 83) % 190), 12);
      g.globalAlpha = 0.5;
      g.fillRect(92, y + 50, 210 + ((i * 57) % 240), 10);
      g.globalAlpha = 1;
      for (let d = 0; d < 4; d++) {
        g.beginPath();
        g.arc(620 + d * 22, y + 42, 7, 0, Math.PI * 2);
        g.fillStyle = d <= (i * 7) % 4 ? VERM : "rgba(244,239,230,0.25)";
        g.fill();
      }
    }
  },
  // 5: the finished report
  (g) => {
    g.fillStyle = "#17151c";
    g.fillRect(0, 0, LAYER_W, LAYER_H);
    g.strokeStyle = VERM;
    g.lineWidth = 8;
    g.strokeRect(4, 4, LAYER_W - 8, LAYER_H - 8);
    g.fillStyle = IVORY;
    g.fillRect(64, 84, 360, 34);
    g.globalAlpha = 0.45;
    g.fillRect(64, 142, 500, 14);
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i === 0 ? VERM : "rgba(244,239,230,0.14)";
      g.fillRect(64 + i * 218, 208, 198, 150);
    }
    for (let i = 0; i < 6; i++) {
      const y = 420 + i * 98;
      g.fillStyle = "rgba(244,239,230,0.16)";
      g.fillRect(64, y + 74, 640, 2);
      g.beginPath();
      g.arc(82, y + 30, 13, 0, Math.PI * 2);
      g.fillStyle = i % 3 === 1 ? VERM : IVORY;
      g.fill();
      g.fillStyle = IVORY;
      g.fillRect(122, y + 14, 250 + ((i * 71) % 170), 13);
      g.globalAlpha = 0.45;
      g.fillRect(122, y + 40, 330 + ((i * 47) % 200), 10);
      g.globalAlpha = 1;
    }
  },
];

export const LAYERS = draw.length;

export function layerTexture(i: number): CanvasTexture {
  const [c, g] = canvas();
  draw[i]?.(g);
  return finish(c);
}
