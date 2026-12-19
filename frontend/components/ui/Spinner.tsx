/** A small loading circle (vermilion arc). Decorative: the label next to it carries the meaning. */
export function Spinner({ size = 16, className = "" }: { size?: number; className?: string }) {
  return <span aria-hidden className={`spinner inline-block shrink-0 ${className}`} style={{ width: size, height: size }} />;
}
