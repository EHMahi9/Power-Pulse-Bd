"use client";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { formatNumber, formatHoursMinutes, formatPercent } from "@/lib/format";
import { calculateBackupAndSolar, CHEMISTRIES } from "@/domain/solar/engine";
const devices = {
  fanCount: "AC Fan",
  bldcFanCount: "BLDC Fan",
  lightCount: "LED Light",
  routerCount: "Router",
  laptopCount: "Laptop",
  phoneCount: "Phone Charger",
  fridgeCount: "Fridge (Inverter)",
  pumpCount: "Water Pump (0.5HP)",
  acCount: "Inverter AC (1 Ton)",
} as const;
const keys = Object.keys(devices) as (keyof typeof devices)[];
const presets = Object.keys(CHEMISTRIES) as (keyof typeof CHEMISTRIES)[];
export default function Page() {
  const { locale } = useApp();
  const n = (x: number) => formatNumber(x, locale);

  const [chemistry, setChem] =
    useState<keyof typeof CHEMISTRIES>("tubular_lead");
  const [p, set] = useState({
    batteryVoltage: 12,
    batteryAh: 120,
    batteryHealthPercent: 86,
    depthOfDischargePercent: 70,
    inverterEfficiencyPercent: 88,
    targetHours: 3,
    fanCount: 2,
    bldcFanCount: 0,
    lightCount: 4,
    routerCount: 1,
    laptopCount: 1,
    phoneCount: 2,
    fridgeCount: 0,
    pumpCount: 0,
    acCount: 0,
    customLoadWatts: 0,
    panelWatts: 300,
    sunlightHours: 4.4,
  });
  const r = calculateBackupAndSolar({ ...p, chemistry });
  function apply() {
    const next = { ...p };
    for (const s of r.loadShedSuggestions) {
      const key = keys.find((k) => devices[k] === s.name);
      if (key) next[key] -= s.count;
      else if (s.name === "Custom Load") next.customLoadWatts = 0;
    }
    set(next);
  }
  function field(k: keyof typeof p, label: string, max = 100000) {
    return (
      <div>
        <label htmlFor={k}>{label}</label>
        <input
          type="number"
          id={k}
          min={0}
          max={max}
          step="any"
          value={p[k]}
          onChange={(e) =>
            set({ ...p, [k]: Math.min(max, Math.max(0, +e.target.value)) })
          }
        />
      </div>
    );
  }
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-[var(--ink)] md:py-12 [&_h2]:text-xl [&_h2]:font-semibold [&_label]:block [&_label]:text-sm [&_label]:font-medium [&_button]:cursor-pointer [&_button]:min-h-11 [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--border)] [&_select]:bg-[var(--surface)] [&_select]:p-3 [&_input:not([type=checkbox])]:w-full [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:border-[var(--border)] [&_input]:p-3 accent-[var(--primary)]">
        <header className="rounded-3xl bg-[#08162E] p-6 text-white md:p-10">
          <h1 className="mb-6 text-xl font-semibold text-slate-200">
            IPS backup planner
          </h1>
          <div
            aria-live="polite"
            className="tabular-nums flex flex-wrap items-end gap-x-14 gap-y-5 [&_strong]:block [&_strong]:text-3xl md:[&_strong]:text-4xl [&_strong]:tracking-tight [&_strong]:mb-1"
          >
            <div>
              <strong>
                {formatHoursMinutes(r.estimatedBackupHours, locale)}
              </strong>
              Estimated backup
            </div>
            <div>
              <strong>{n(r.totalLoadWatts)} W</strong>Connected load
            </div>
            <div>
              <strong>{formatNumber(r.usableWattHours, locale, 1)} Wh</strong>
              Usable energy
            </div>
            <span
              className={
                "rounded-full px-4 py-2 font-semibold capitalize " +
                {
                  ready: "bg-emerald-100 text-emerald-900",
                  critical: "bg-red-100 text-red-900",
                  caution: "bg-amber-100 text-amber-900",
                  no_load: "bg-slate-100 text-slate-900",
                }[r.status]
              }
            >
              {r.status.replace("_", " ")}
            </span>
          </div>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7">
            <h2>Battery setup</h2>
            <div className="flex flex-wrap gap-2">
              {presets.map((c) => (
                <button
                  key={c}
                  aria-pressed={chemistry === c}
                  className="rounded-xl border border-[var(--border)] px-3 text-sm capitalize aria-pressed:bg-[var(--primary)] aria-pressed:text-white"
                  onClick={() => {
                    setChem(c);
                    set({ ...p, depthOfDischargePercent: CHEMISTRIES[c].dod });
                  }}
                >
                  {c === "lifepo4" ? "LiFePO₄" : c.replace("_", " ")}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {field("batteryVoltage", "Voltage (V)")}
              {field("batteryAh", "Capacity (Ah)")}
              {field("batteryHealthPercent", "Health (%)", 100)}
              {field("depthOfDischargePercent", "DoD (%)", 100)}
              {field("inverterEfficiencyPercent", "Inverter eff. (%)", 100)}
              {field("targetHours", "Target (hours)")}
            </div>
            <h2>Solar recharge</h2>
            <div className="grid grid-cols-2 gap-4">
              {field("panelWatts", "Panel watts")}
              {field("sunlightHours", "Sunlight hours", 24)}
            </div>
            <p>
              Daily recharge coverage{" "}
              <b>{formatPercent(r.rechargeCoveragePercent, locale)}</b>
            </p>
            <progress
              aria-label="Recharge coverage"
              className="w-full accent-[var(--energy)]"
              max={100}
              value={r.rechargeCoveragePercent}
            />
          </section>
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7 tabular-nums">
            {r.loadShedSuggestions.length > 0 && (
              <div className="space-y-3 rounded-xl bg-[var(--surface-subtle)] p-4">
                <b>
                  {r.loadShedSuggestions.length === r.loadItems.length &&
                  r.loadShedSuggestions.every((s) =>
                    r.loadItems.some(
                      (i) => i.name === s.name && i.count === s.count,
                    ),
                  )
                    ? "No device can run for the full target. Disconnect all or increase capacity."
                    : "Disconnect for " +
                      formatHoursMinutes(p.targetHours, locale) +
                      " of backup"}
                </b>
                <ul>
                  {r.loadShedSuggestions.map((s) => (
                    <li key={s.name}>
                      {n(s.count)} × {s.name} · {n(s.watts)} W
                    </li>
                  ))}
                </ul>
                <button
                  className="rounded-lg bg-[var(--primary)] px-4 text-white"
                  onClick={apply}
                >
                  Apply suggestion
                </button>
              </div>
            )}
            <h2>Appliances</h2>
            <div className="divide-y divide-[var(--border)]">
              {keys.map((k) => (
                <div
                  className="flex items-center justify-between gap-2 py-2"
                  key={k}
                >
                  {devices[k]}
                  <div className="flex items-center rounded-xl bg-[var(--surface-subtle)]">
                    <button
                      className="w-11 disabled:opacity-40"
                      disabled={!p[k]}
                      aria-label={"Remove " + devices[k]}
                      onClick={() => set({ ...p, [k]: p[k] - 1 })}
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center">{n(p[k])}</span>
                    <button
                      className="w-11"
                      aria-label={"Add " + devices[k]}
                      onClick={() => set({ ...p, [k]: p[k] + 1 })}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {field("customLoadWatts", "Custom load (W)")}
            <p className="rounded-xl border-l-4 border-[var(--energy)] bg-[var(--surface-subtle)] p-4">
              An AC fan draws 81 W. Switching to a 28 W BLDC fan saves 53 W per
              fan.
            </p>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
