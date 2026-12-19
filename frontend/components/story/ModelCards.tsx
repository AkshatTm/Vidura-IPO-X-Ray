import { Reveal } from "@/components/motion/Reveal";
import { MODELS } from "@/lib/content/build";
import { Bars } from "./Bars";

/** The three fine-tuned models, one row each: what it does, how it was trained, and before against after. */
export function ModelCards() {
  return (
    <div className="mt-12">
      {MODELS.cards.map((c) => (
        <Reveal key={c.id} as="article" className="grid gap-x-16 gap-y-8 border-t border-rule py-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-tight tracking-[-0.03em]">{c.name}</h3>
            <p className="mt-1 text-accent-ink">{c.base}</p>
            <p className="mt-4 max-w-[44ch] text-[1.05rem]">{c.job}</p>
            <dl className="mt-6 max-w-xl divide-y divide-rule border-y border-rule text-[0.95rem]">
              {c.rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 py-2.5">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="md:pt-2">
            <Bars {...c.chart} />
            <p className="mt-5 text-sm text-muted">{c.note}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
