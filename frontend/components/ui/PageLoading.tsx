import type { StringKey } from "@/lib/copy";
import { t } from "@/lib/copy";
import { Spinner } from "./Spinner";

/**
 * The one loading state for a page that is opening: a circle and a short line. Used by the route
 * `loading.tsx` files and by the components' own data loading, so the same markup stays on screen
 * from the click until the content is there.
 */
export function PageLoading({ label }: { label: StringKey }) {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[55dvh] place-items-center">
      <div className="flex flex-col items-center gap-4 text-center">
        <Spinner size={36} />
        <p className="text-base text-muted">{t(label)}</p>
      </div>
    </div>
  );
}
