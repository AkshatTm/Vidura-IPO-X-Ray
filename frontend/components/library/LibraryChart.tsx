"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Ipo } from "@/lib/library";
import { useT } from "@/lib/useT";

const CR = 1e7;
const MAX_LABEL = 26;
const TICKS = [0, 1000, 5000, 10000, 20000, 30000]; // ₹ crore

/** One-line company label: long names end in "…" instead of wrapping. */
function NameTick({ x, y, payload }: { x?: number | string; y?: number | string; payload?: { value: string } }) {
  const name = payload?.value ?? "";
  return (
    <text x={x} y={y} dy="0.35em" textAnchor="end" fontSize={13} fill="var(--text)">
      <title>{name}</title>
      {name.length > MAX_LABEL ? `${name.slice(0, MAX_LABEL - 1).trimEnd()}…` : name}
    </text>
  );
}

/** Issue size of every IPO, split into fresh issue (saffron) and offer for sale (sand). Hidden with fewer than two sizes. */
export function LibraryChart({ ipos }: { ipos: Ipo[] }) {
  const { t } = useT();
  const rows = ipos
    .filter((i) => Number(i.issue_size_inr) > 0)
    .map((i) => ({
      name: i.company.replace(/ (Limited|Ltd\.?)$/i, ""),
      fresh: Number(i.fresh_inr ?? 0) / CR,
      ofs: Number(i.ofs_inr ?? 0) / CR,
      total: Number(i.issue_size_inr) / CR,
    }))
    // Less than 1% left over is rounding in the document, not a missing part.
    .map((r) => {
      const rest = r.total - r.fresh - r.ofs;
      const row = { ...r, rest: rest > r.total * 0.01 ? rest : 0 };
      // Bar length grows with the square root of the size, so small IPOs stay visible next to Jio.
      // The colours share that length by their true percentages.
      const unit = Math.sqrt(r.total) / r.total;
      return { ...row, freshLen: row.fresh * unit, ofsLen: row.ofs * unit, restLen: row.rest * unit };
    })
    .sort((a, b) => b.total - a.total);
  if (rows.length < 2) return null;
  const longest = Math.sqrt(rows[0]!.total);
  const unsplit = rows.some((r) => r.rest > 0);
  return (
    <section aria-labelledby="lib-chart" className="mb-8 rounded-[16px] border border-rule bg-surface p-5 shadow-[var(--shadow-card)]">
      <h2 id="lib-chart" className="text-lg font-semibold">{t("lib.chart.h")}</h2>
      <p className="text-sm text-muted">{t("lib.chart.sub")}</p>
      <div className="mt-3" style={{ height: rows.length * 28 + 40 }} role="img" aria-label={t("lib.chart.h")}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 24, bottom: 0, left: 8 }} barSize={14}>
            <XAxis type="number" domain={[0, longest]} ticks={TICKS.map(Math.sqrt).filter((v) => v <= longest)} tick={{ fontSize: 14, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} tickFormatter={(v: number) => Math.round(v * v).toLocaleString("en-IN")} />
            <YAxis type="category" dataKey="name" width={196} interval={0} tick={<NameTick />} axisLine={false} tickLine={false} />
            <Tooltip itemStyle={{ color: "var(--text)" }} cursor={{ fill: "var(--surface-2)" }} contentStyle={{ background: "var(--surface)", border: "1px solid var(--rule)", borderRadius: 10, fontSize: 14 }} formatter={(_v, name, item) => {
                const key = String(item.dataKey).replace("Len", "") as "fresh" | "ofs" | "rest";
                return [`₹${Number(item.payload[key]).toLocaleString("en-IN", { maximumFractionDigits: 0 })} crore`, name];
              }} />
            <Bar dataKey="freshLen" stackId="a" name={t("lib.fresh.name")} fill="var(--chart-1)" />
            <Bar dataKey="ofsLen" stackId="a" name={t("lib.ofs.name")} fill="var(--chart-3)" />
            {unsplit && <Bar dataKey="restLen" stackId="a" name="Split not stated" fill="var(--text-muted)" fillOpacity={0.35} />}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 flex gap-5 text-sm text-muted">
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px]" style={{ background: "var(--chart-1)" }} />{t("lib.fresh.name")}</li>
        <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px]" style={{ background: "var(--chart-3)" }} />{t("lib.ofs.name")}</li>
        {unsplit && <li className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px] opacity-35" style={{ background: "var(--text-muted)" }} />Split not stated</li>}
      </ul>
    </section>
  );
}
