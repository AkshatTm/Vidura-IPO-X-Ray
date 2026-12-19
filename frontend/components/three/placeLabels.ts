/** Moves the HTML labels over the scene and sets how visible they are. */
export function placeLabels(box: HTMLElement | null, opacity: number, transform: (i: number) => string | null): void {
  if (!box) return;
  box.style.opacity = String(opacity);
  Array.from(box.children).forEach((el, i) => {
    const t = transform(i);
    if (t) (el as HTMLElement).style.transform = t;
  });
}
