"use client";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import {
  formatNumber,
  formatBdt,
  formatPercent,
  formatHoursMinutes,
} from "@/lib/format";
import Link from "next/link";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { calculateBackupAndSolar } from "@/domain/solar/engine";
import { buildPaybackCashflow } from "@/domain/proposals/pricing";
import { BD_DISTRICTS } from "@/domain/districts/bd-64";
const districts = [...BD_DISTRICTS].sort(
  (a, b) =>
    a.division.localeCompare(b.division) || a.nameEn.localeCompare(b.nameEn),
);
const options = districts.map((d) => (
  <option key={d.code} value={d.code}>
    {d.division} · {d.nameEn} / {d.nameBn} · {d.utility}
  </option>
));
const seasons = {
  avg: "avgPsh",
  dry: "pshDry",
  monsoon: "pshMonsoon",
  winter: "pshWinter",
} as const;
export default function Page() {
  const { locale } = useApp();
  const n = (x: number) => formatNumber(x, locale);
  const [monthlyKwh, setKwh] = useState(350);
  const [sanctionedLoadKw, setKw] = useState(3);
  const [billingMode, setMode] = useState<"prepaid" | "postpaid">("postpaid");
  const money = (x: number) => formatBdt(x, locale);
  const [code, setCode] = useState("dhaka");
  const [season, setSeason] = useState<keyof typeof seasons>("avg");
  const district = districts.find((d) => d.code === code)!;
  const sunlightHours = district[seasons[season]];
  const { netMetering: r } = calculateBackupAndSolar({
    batteryAh: 0,
    batteryVoltage: 0,
    monthlyKwh,
    sanctionedLoadKw,
    billingMode,
    sunlightHours,
  });
  const series = buildPaybackCashflow(
    r.annualSavingsBdt,
    r.estimatedCapexBdt,
    0,
    0,
    10,
  );
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-[var(--ink)] md:py-12 [&_h2]:text-xl [&_h2]:font-semibold [&_label]:block [&_label]:text-sm [&_label]:font-medium [&_button]:cursor-pointer [&_button]:min-h-11 [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--border)] [&_select]:bg-[var(--surface)] [&_select]:p-3 [&_input:not([type=checkbox])]:w-full [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:border-[var(--border)] [&_input]:p-3 accent-[var(--primary)]">
        <header className="rounded-3xl bg-[#08162E] p-6 text-white md:p-10">
          <h1 className="mb-6 text-xl font-semibold text-slate-200">
            Solar return calculator
          </h1>
          <div
            aria-live="polite"
            className="tabular-nums flex flex-wrap items-end gap-x-14 gap-y-5 [&_strong]:block [&_strong]:text-3xl md:[&_strong]:text-4xl [&_strong]:tracking-tight [&_strong]:mb-1"
          >
            <div>
              <strong>{n(r.recommendedKw)} kWp</strong>Recommended size
            </div>
            <div>
              <strong>{n(r.monthlyGenerationKwh)} kWh</strong>Monthly generation
            </div>
            <div>
              <strong>{money(r.annualSavingsBdt)}</strong>Annual savings
            </div>
          </div>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7">
            <h2>Site &amp; meter</h2>
            <div>
              <label htmlFor="district">District and utility zone</label>
              <select
                id="district"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              >
                {options}
              </select>
            </div>
            <div>
              <label htmlFor="season">Season</label>
              <select
                id="season"
                value={season}
                onChange={(e) =>
                  setSeason(e.target.value as keyof typeof seasons)
                }
              >
                <option value="avg">Annual average</option>
                <option value="dry">Dry</option>
                <option value="monsoon">Monsoon</option>
                <option value="winter">Winter</option>
              </select>
            </div>
            <p className="text-[var(--ink-muted)]">
              {district.utility} · {formatHoursMinutes(sunlightHours, locale)}{" "}
              peak sun per day
            </p>
            <div>
              <label htmlFor="kwh">Monthly use (kWh)</label>
              <input
                id="kwh"
                type="number"
                min={0}
                max={1200}
                value={monthlyKwh}
                onChange={(e) =>
                  setKwh(Math.min(1200, Math.max(0, +e.target.value)))
                }
              />
              <input
                aria-label="Adjust monthly kWh"
                type="range"
                min={0}
                max={1200}
                value={monthlyKwh}
                onChange={(e) => setKwh(+e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="kw">Sanctioned load (kW)</label>
              <input
                id="kw"
                type="number"
                min={1}
                max={15}
                step={0.1}
                value={sanctionedLoadKw}
                onChange={(e) =>
                  setKw(Math.min(15, Math.max(1, +e.target.value)))
                }
              />
            </div>
            <fieldset>
              <legend className="text-sm font-medium">Billing mode</legend>
              <div className="mt-1 flex rounded-xl bg-[var(--surface-subtle)] p-1">
                {(["prepaid", "postpaid"] as const).map((m) => (
                  <button
                    key={m}
                    aria-pressed={billingMode === m}
                    className="flex-1 rounded-lg capitalize aria-pressed:bg-[var(--primary)] aria-pressed:text-white"
                    onClick={() => setMode(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </fieldset>
            <p>
              Net-metering cap ({formatPercent(r.capPct, locale)}) ·{" "}
              {n(r.maxAllowedKw)} kW
            </p>
            {r.singlePhaseEligible && (
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-2 text-sm text-emerald-900">
                Single-phase eligible
              </span>
            )}
          </section>
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7 tabular-nums">
            <h2>Investment outlook</h2>
            <dl className="grid gap-4 sm:grid-cols-2 [&_dd]:font-semibold [&_dt]:text-sm [&_dt]:text-[var(--ink-muted)]">
              <div>
                <dt>Estimated CapEx ±15%</dt>
                <dd>{money(r.estimatedCapexBdt)}</dd>
              </div>
              <div>
                <dt>Simple payback</dt>
                <dd>
                  {r.annualSavingsBdt
                    ? r.simplePaybackYearsRange.map(n).join(" – ") + " years"
                    : "Unavailable"}
                </dd>
              </div>
              <div>
                <dt>CO₂ avoided</dt>
                <dd>{n(r.co2SavedKgPerYear)} kg/year</dd>
              </div>
            </dl>
            <h2>10-year cumulative cash flow (৳)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={series} margin={{ right: 14 }}>
                <XAxis dataKey="year" fontSize={12} />
                <YAxis tickFormatter={(v) => n(v / 1000) + "k"} fontSize={11} />
                <Tooltip labelFormatter={(v) => "Year " + v} />
                <ReferenceLine
                  y={0}
                  stroke="var(--ink-muted)"
                  strokeDasharray="4 4"
                />
                <Area
                  dataKey="cumulativeBdt"
                  name="Net cash (৳)"
                  stroke="var(--primary)"
                  strokeWidth={3}
                  fill="var(--primary)"
                  fillOpacity={0.12}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
            <p className="text-sm text-[var(--ink-muted)]">
              <b>Scenario projection — not guaranteed</b>
              <br />
              Each year repeats the selected solar conditions with flat tariffs
              and no panel degradation.
            </p>
            <Link
              className="inline-block rounded-xl bg-[var(--primary)] px-5 py-3 font-semibold text-white"
              href="/proposals/new"
            >
              Create a branded PDF quote →
            </Link>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
