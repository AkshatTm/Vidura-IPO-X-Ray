import type { ReactNode } from "react";
import { ScrollTop } from "@/components/motion/ScrollTop";

/** A template re-mounts on every navigation, so each page settles in the same way and starts at its top. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="page-in">
      <ScrollTop />
      {children}
    </div>
  );
}
