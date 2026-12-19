// Renders the Mermaid diagrams of ../docs/how-it-was-built.md to themed SVG, once as a wide (LR) and
// once as a tall (TB) drawing for phones, into lib/content/diagrams.json. The app inlines the SVG, so
// no Mermaid code reaches the browser. Colours become CSS variables and follow the site theme.
//
//   pnpm diagrams           write
//   pnpm diagrams --check   exit 1 when a diagram in the doc changed and was not rendered again
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const DOC = join(here, "../../docs/how-it-was-built.md");
const OUT = join(here, "../lib/content/diagrams.json");

const doc = readFileSync(DOC, "utf8").replaceAll("\r\n", "\n");
const sources = [...doc.matchAll(/<!-- diagram: (\w+) -->\n```mermaid\n([\s\S]*?)```/g)].map(([, name, src]) => ({ name, src: src.trim() }));
if (!sources.length) throw new Error("no named diagrams found in docs/how-it-was-built.md");
const hash = createHash("sha256").update(JSON.stringify(sources)).digest("hex").slice(0, 16);

if (process.argv.includes("--check")) {
  const ok = JSON.parse(readFileSync(OUT, "utf8")).hash === hash;
  if (!ok) console.error("lib/content/diagrams.json is stale: run pnpm diagrams");
  process.exit(ok ? 0 : 1);
}

// Stand-in colours, each swapped for a design token after rendering.
const TOKENS = { "#010203": "var(--dg-fill)", "#040506": "var(--dg-line)", "#070809": "var(--dg-text)", "#0a0b0c": "var(--dg-edge)", "#0d0e0f": "var(--dg-label)" };
const themeVariables = {
  fontFamily: "Schibsted Grotesk, sans-serif",
  fontSize: "16px",
  primaryColor: "#010203",
  mainBkg: "#010203",
  primaryBorderColor: "#040506",
  nodeBorder: "#040506",
  primaryTextColor: "#070809",
  nodeTextColor: "#070809",
  textColor: "#070809",
  lineColor: "#0a0b0c",
  edgeLabelBackground: "#0d0e0f",
};

const { chromium } = await import("@playwright/test");
const require = createRequire(import.meta.url);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500&display=block"><p style="font-family:Schibsted Grotesk">x</p><div id="stage"></div>',
);
await page.evaluate(() => document.fonts.ready);
await page.addScriptTag({ path: join(dirname(require.resolve("mermaid")), "mermaid.min.js") });

const diagrams = {};
for (const { name, src } of sources) {
  diagrams[name] = {};
  for (const [size, dir, flow] of [
    ["wide", "LR", { nodeSpacing: 26, rankSpacing: 34, wrappingWidth: 118, padding: 12 }],
    ["tall", "TB", { nodeSpacing: 8, rankSpacing: 28, wrappingWidth: 74, padding: 7 }],
  ]) {
    let svg = await page.evaluate(
      async ({ id, code, flow, themeVariables }) => {
        window.mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          themeVariables,
          flowchart: { htmlLabels: false, curve: "basis", ...flow },
          htmlLabels: false,
        });
        return (await window.mermaid.render(id, code)).svg;
      },
      { id: `dg-${name}-${size}`, code: src.replace(/^flowchart \w+/, `flowchart ${dir}`), flow, themeVariables },
    );
    for (const [from, to] of Object.entries(TOKENS)) svg = svg.replaceAll(from, to);
    // a fully rounded box is a fine-tuned model
    svg = svg.replace(/<g class="node default"([^>]*><rect[^>]*height="([\d.]+)" rx="([\d.]+)")/g, (all, rest, h, rx) =>
      Number(rx) * 2 === Number(h) ? `<g class="node model"${rest}` : all,
    );
    diagrams[name][size] = svg;
  }
}
await browser.close();
writeFileSync(OUT, JSON.stringify({ hash, diagrams }, null, 1) + "\n");
console.log(`rendered ${sources.length} diagrams, ${Math.round(JSON.stringify(diagrams).length / 1024)} KB`);
