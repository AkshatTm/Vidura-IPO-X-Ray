# Design direction: Ink and Vermilion

The site look was redone from the logo outward. This note records the choices and why, so the next change starts from the same place.

## Palette (decided by comparing two directions)

| Direction | Verdict |
|---|---|
| Deep ink with warm gold (what the UI UX Pro Max generator suggested for "premium fintech") | Rejected. Gold fights the logo's orange and reads as generic luxury. |
| Light editorial paper with ink type | Kept as the base, because the Taste skill says to take colour from the material and the logo already is ink, ivory and orange. |

Final: **paper** (`#f3f0ea`) for pages, **ink** (`#0d0c10`) for the immersive sections (hero, "what Vidura won't do", final call, footer), and **vermilion** (`#e2591b`, the exact orange of the logo) as the one accent. Risk colours (`--ok`, `--query`, `--bad`) stay reserved for verdicts and always come with an icon and a word. Tokens live in `frontend/app/globals.css`; dark theme has its own set.

## Type

One family, **Schibsted Grotesk** (400 to 800), set large and tight (`-0.04em`) for display, plus **JetBrains Mono** only for code-like values. No serif, no all-caps labels, no tabular figures in running text (they spread commas).

## Motion

- Smooth scrolling with Lenis, driven by GSAP's ticker; off under reduced motion.
- Headings rise out of a mask word by word (CSS transition switched on by an IntersectionObserver). Blocks lift in once (`Reveal`). Numbers count up (`CountUp`).
- The pipeline rule fills as the page scrolls and each stage lights up.
- The hero is a WebGL scene (React Three Fiber): a prospectus drawn as a fan of pages with a vermilion scan line reading through it, parallax on the pointer, pages fanning apart as the hero scrolls away. Nine pages on desktop, five on phones. Without WebGL or with reduced motion the poster image is shown.
- Route changes use `app/template.tsx` (a 420 ms rise).
- Every control has a hover and a press state; buttons sink on press, links draw their underline.

## Rules kept from the earlier design

English only, no arrows on buttons, no all-caps eyebrows, verdict colours reserved, reduced motion respected, content unchanged.

## Skills used

Frontend Design (Anthropic), Taste, UI UX Pro Max, GSAP skills, Emil Kowalski's skills, Three.js skills. Impeccable is used as the review pass.
