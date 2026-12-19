import { OTHER_ML } from "@/lib/content/build";

/** Every other model and method: what runs in the product, then what was tried and left out. */
export function OtherMethods() {
  return (
    <div className="mt-12 space-y-14">
      {OTHER_ML.groups.map((g) => (
        <div key={g.h}>
          <h3 className="text-xl font-semibold tracking-tight">{g.h}</h3>
          <dl className="mt-4 max-w-5xl">
            {g.rows.map((r) => (
              <div key={r.what} className="grid gap-x-10 gap-y-1 border-t border-rule py-5 md:grid-cols-[17rem_1fr]">
                <dt>
                  <span className="block text-lg font-semibold leading-snug">{r.what}</span>
                  <span className="text-sm text-muted">{r.job}</span>
                </dt>
                <dd className="max-w-[62ch] text-muted">{r.b}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
