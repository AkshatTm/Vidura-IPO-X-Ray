/** Moves the HTML labels over the scene and sets how visible they are. */
export function placeLabels(box: HTMLElement | null, opacity: number, transform: (i: number) => string | null): void {
  if (!box) return;
  box.style.opacity = String(opacity);
  Array.from(box.children).forEach((el, i) => {
    const t = transform(i);
    if (t) (el as HTMLElement).style.transform = t;
  });
}

/** Puts the card beside a point, on the side with more room and inside the scene. On phones CSS docks it instead. */
export function placeCard(el: HTMLElement | null, x: number, y: number, gap: number, size: { width: number; height: number }): void {
  if (!el) return;
  if (window.innerWidth < 768) {
    el.style.top = el.style.bottom = el.style.transform = "";
    return;
  }
  const left = x < size.width / 2 ? x + gap : x - gap - el.offsetWidth;
  const px = Math.min(Math.max(left, 0), size.width - el.offsetWidth);
  const py = Math.min(Math.max(y - el.offsetHeight / 2, 8), size.height - el.offsetHeight - 8);
  el.style.top = "0";
  el.style.bottom = "auto";
  el.style.transform = `translate(${px}px, ${py}px)`;
}
