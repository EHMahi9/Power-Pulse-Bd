"use client";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { formatNumber, formatHoursMinutes } from "@/lib/format";
import { useEffect, useRef, type FormEvent } from "react";
import { z } from "zod";
import { OutageReportInputSchema } from "@/domain/outages/rules";
import { BD_DISTRICTS } from "@/domain/districts/bd-64";
import { BangladeshRadarMap } from "@/components/outages/BangladeshRadarMap";
const districts = [...BD_DISTRICTS].sort(
  (a, b) =>
    a.division.localeCompare(b.division) || a.nameEn.localeCompare(b.nameEn),
);
const options = districts.map((d) => (
  <option key={d.code} value={d.code}>
    {d.division} · {d.nameEn} / {d.nameBn} · {d.utility}
  </option>
));
const feed = z.object({
  source: z.string(),
  activeCount: z.number(),
  activeDistricts: z.number(),
  topDistricts: z.array(
    z.object({ district: z.string(), count: z.number().positive() }),
  ),
  recentPublic: z.array(
    OutageReportInputSchema.pick({
      district: true,
      startedAt: true,
      severity: true,
      outageType: true,
      durationHours: true,
    }),
  ),
});
const url = "/api/v1/outages";
function now() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export default function Page() {
  const { locale } = useApp();
  const n = (x: number) => formatNumber(x, locale);

  const [data, setData] = useState<z.infer<typeof feed>>();
  const [started, setStarted] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Loading reports…");
  const latest = useRef(0);
  const name = (code: string) => {
    const d = districts.find((x) => x.code === code);
    return locale === "bn" ? d?.nameBn : d?.nameEn;
  };
  async function refresh() {
    const id = ++latest.current;
    setStatus("Loading reports…");
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw Error();
      const next = feed.parse(await res.json());
      if (id === latest.current) {
        setData(next);
        setStatus("");
      }
    } catch {
      if (id === latest.current)
        setStatus("Could not refresh reports. Please retry.");
    }
  }
  useEffect(() => {
    setStarted(now());
    void refresh();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const input = OutageReportInputSchema.safeParse({
      ...fields,
      durationHours: Number(fields.durationHours),
    });
    if (!input.success) {
      setMessage(input.error.issues[0]?.message ?? "Check the report details.");
      return;
    }
    setBusy(true);
    setMessage("Submitting…");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input.data),
      });
      if (!res.ok) {
        setMessage(
          res.status === 429
            ? "Too many reports. Try again later."
            : "Report failed. Check details and retry.",
        );
        return;
      }
      form.reset();
      setStarted(now());
      setMessage(
        "Report received. Only outages started within 12 hours appear here.",
      );
      await refresh();
    } catch {
      setMessage("Could not confirm submission. Refresh before retrying.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-[var(--ink)] md:py-12 [&_h2]:text-xl [&_h2]:font-semibold [&_label]:block [&_label]:text-sm [&_label]:font-medium [&_button]:cursor-pointer [&_button]:min-h-11 [&_select]:w-full [&_select]:min-w-0 [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--border)] [&_select]:bg-[var(--surface)] [&_select]:p-3 [&_input:not([type=checkbox])]:w-full [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:border-[var(--border)] [&_input]:p-3 accent-[var(--primary)]">
        <header className="rounded-3xl bg-[#08162E] p-6 text-white md:p-10">
          <h1 className="mb-6 text-xl font-semibold text-slate-200">
            Community outage reports
          </h1>
          <div
            aria-live="polite"
            className="tabular-nums flex flex-wrap items-end gap-x-14 gap-y-5 [&_strong]:block [&_strong]:text-3xl md:[&_strong]:text-4xl [&_strong]:tracking-tight [&_strong]:mb-1"
          >
            <div>
              <strong>{data ? n(data.activeDistricts) : "—"}</strong>Active
              districts
            </div>
            <div>
              <strong>{data ? n(data.activeCount) : "—"}</strong>Reports in the
              past 12 hours
            </div>
            {data?.source === "demo" && (
              <b className="text-amber-200">
                Demo data · includes sample reports
              </b>
            )}
          </div>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
          <section className="card-surface min-w-0 space-y-5 p-5 md:p-7">
            <h2>Report an outage</h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Reports are public. Leave out names, phone numbers and exact
              addresses.
            </p>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label htmlFor="district">District</label>
                <select
                  required
                  id="district"
                  name="district"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                  <option disabled value="">
                    Choose district
                  </option>
                  {options}
                </select>
              </div>
              <div>
                <label htmlFor="area">Area or feeder</label>
                <input required id="area" name="area" maxLength={100} />
              </div>
              <div>
                <label htmlFor="type">Outage type</label>
                <select id="type" name="outageType">
                  <option value="loadshedding">Load shedding</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="power_on">Power restored</option>
                </select>
              </div>
              <div>
                <label htmlFor="start">Started at (device local time)</label>
                <input
                  required
                  id="start"
                  name="startedAt"
                  type="datetime-local"
                  value={started}
                  onChange={(e) => setStarted(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="duration">Duration (hours)</label>
                <input
                  required
                  type="number"
                  min={0}
                  max={48}
                  step="any"
                  defaultValue={1}
                  id="duration"
                  name="durationHours"
                />
              </div>
              <div>
                <label htmlFor="severity">Severity</label>
                <select id="severity" name="severity" defaultValue="medium">
                  {["low", "medium", "high", "critical"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="note">Note (optional)</label>
                <textarea
                  className="w-full rounded-lg border border-[var(--border)] p-3"
                  id="note"
                  name="note"
                  maxLength={400}
                />
              </div>
              <button
                disabled={busy}
                className="w-full rounded-xl bg-[var(--primary)] font-semibold text-white disabled:opacity-60"
              >
                Submit report
              </button>
              <p role="status">{message}</p>
            </form>
          </section>
          <div className="min-w-0 space-y-6">
            <BangladeshRadarMap
              activeByDistrict={Object.fromEntries(
                (data?.topDistricts ?? []).map((t) => [t.district, t.count])
              )}
              onSelectDistrict={(code) => setSelectedDistrict(code)}
            />
            <section className="card-surface min-w-0 space-y-5 p-5 md:p-7 tabular-nums">
            <div className="flex items-center justify-between">
              <h2>Top districts</h2>
              <button
                className="px-2 text-[var(--primary)]"
                onClick={() => void refresh()}
              >
                Refresh
              </button>
            </div>
            <p role="status">{status}</p>
            {data?.activeCount === 0 && <p>No recent outages reported.</p>}
            {data?.topDistricts.slice(0, 8).map((d) => (
              <div key={d.district}>
                <div className="flex justify-between">
                  {name(d.district)}
                  <b>{n(d.count)}</b>
                </div>
                <div className="mt-2 h-2 rounded-full bg-[var(--surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--outage)]"
                    style={{
                      width:
                        (100 * d.count) / (data.topDistricts[0]?.count || 1) +
                        "%",
                    }}
                  />
                </div>
              </div>
            ))}
            <h2>Recent reports</h2>
            {data?.recentPublic.map((r, i) => (
              <article key={i} className="border-t border-[var(--border)] pt-4">
                <b>
                  {name(r.district)} ·{" "}
                  {r.outageType === "loadshedding"
                    ? "Load shedding"
                    : "Maintenance"}
                </b>
                <p>
                  {r.severity} severity ·{" "}
                  {formatHoursMinutes(r.durationHours, locale)}
                </p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Local resident ·{" "}
                  {r.startedAt.toLocaleString(
                    locale === "bn" ? "bn-BD" : "en-GB",
                    { dateStyle: "medium", timeStyle: "short" },
                  )}
                </p>
              </article>
            ))}
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
