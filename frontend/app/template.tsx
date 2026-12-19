import type { ReactNode } from "react";

/** A template re-mounts on every navigation, so each page settles in the same way. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-in">{children}</div>;
}
