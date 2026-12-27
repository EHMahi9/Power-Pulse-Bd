"use client";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { formatNumber, formatBdt } from "@/lib/format";
import { calculateLtaBill } from "@/domain/tariffs/berc-lta";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
export default function Page() {
  const { locale } = useApp();
  const n = (x: number) => formatNumber(x, locale);
  const [monthlyKwh, setKwh] = useState(350);
  const [sanctionedLoadKw, setKw] = useState(3);
  const [billingMode, setMode] = useState<"prepaid" | "postpaid">("postpaid");
  const money = (x: number) => formatBdt(x, locale);
  const [late, setLate] = useState(false);
  const b = calculateLtaBill({
    monthlyKwh,
    sanctionedLoadKw,
    billingMode,
    isLate: billingMode === "postpaid" && late,
  });
  const rows = b.slabBreakdown.map((s, i) => ({
    ...s,
    label: b.isLifeline ? "Lifeline" : "Slab " + n(i + 1),
  }));
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-[var(--ink)] md:py-12 [&_h2]:text-xl [&_h2]:font-semibold [&_label]:block [&_label]:text-sm [&_label]:font-medium [&_button]:cursor-pointer [&_button]:min-h-11 [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--border)] [&_select]:bg-[var(--surface)] [&_select]:p-3 [&_input:not([type=checkbox])]:w-full [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:border-[var(--border)] [&_input]:p-3 accent-[var(--primary)]">
        <header className="rounded-3xl bg-[#08162E] p-6 text-white md:p-10">
          <h1 className="mb-6 text-xl font-semibold text-slate-200">
            BERC LT-A bill calculator
          </h1>
          <div
            aria-live="polite"
            className="tabular-nums flex flex-wrap items-end gap-x-14 gap-y-5 [&_strong]:block [&_strong]:text-3xl md:[&_strong]:text-4xl [&_strong]:tracking-tight [&_strong]:mb-1"
          >
            <div>
              <strong>{money(b.totalBdt)}</strong>Estimated monthly bill
            </div>
            <div>
              <strong>৳{n(b.effectiveRatePerKwh)}</strong>Effective rate per kWh
            </div>
            {b.isLifeline && (
              <span className="rounded-full bg-emerald-100 px-4 py-2 text-emerald-900">
                Lifeline
              </span>
            )}
          </div>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7">
            <h2>Meter details</h2>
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
            {billingMode === "postpaid" && (
              <label htmlFor="late">
                <input
                  id="late"
                  type="checkbox"
                  checked={late}
                  onChange={(e) => setLate(e.target.checked)}
                />{" "}
                Late payment
              </label>
            )}
            {b.cliffWarning && (
              <p
                role="status"
                className="rounded-xl border-l-4 border-[var(--solar)] bg-[var(--surface-subtle)] p-4 text-[var(--solar-text)]"
              >
                {locale === "bn"
                  ? b.cliffWarning.messageBn
                  : b.cliffWarning.messageEn}
              </p>
            )}
          </section>
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7 tabular-nums">
            <h2>Energy charges by slab</h2>
            {rows.length ? (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={rows}>
                  <XAxis dataKey="label" fontSize={11} />
                  <YAxis width={52} fontSize={11} />
                  <Tooltip />
                  <Bar
                    name="Charge (৳)"
                    dataKey="chargeBdt"
                    fill="var(--primary)"
                    maxBarSize={64}
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p>No energy used.</p>
            )}
            <table className="w-full text-right text-sm [&_tr]:border-b [&_tr]:border-[var(--border)] [&_td]:py-3">
              <thead>
                <tr>
                  <th className="text-left">Slab</th>
                  <th>kWh</th>
                  <th>৳/kWh</th>
                  <th>৳</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.label}>
                    <th className="text-left">{s.label}</th>
                    <td>{n(s.kwh)}</td>
                    <td>{n(s.rate)}</td>
                    <td>{n(s.chargeBdt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {Object.entries({
              Energy: b.energyChargeBdt,
              Demand: b.demandChargeBdt,
              "Prepaid rebate": -b.rebateBdt || 0,
              "Late surcharge": b.lateSurchargeBdt,
            }).map(([label, x]) => (
              <p key={label} className="flex justify-between">
                {label}
                <b>{money(x)}</b>
              </p>
            ))}
          </section>
        </div>
      </div>
    </PageShell>
  );
}
