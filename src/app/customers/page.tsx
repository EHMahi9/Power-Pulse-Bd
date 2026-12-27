"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Plus, AlertCircle } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { BD_DISTRICTS } from "@/domain/districts/bd-64";

interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  districtCode: string | null;
  sanctionedLoadKw: number | null;
  createdAt: string;
}

export default function CustomersPage() {
  const [rows, setRows] = useState<CustomerRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [districtCode, setDistrictCode] = useState("dhaka");
  const [sanctionedLoadKw, setSanctionedLoadKw] = useState("4");

  async function load() {
    try {
      const res = await fetch("/api/v1/customers");
      if (res.status === 401 || res.status === 503) {
        const d = (await res.json()) as { error?: string };
        setNotice(d.error ?? "Sign in with a connected database to manage customers.");
        return;
      }
      const data = (await res.json()) as { customers?: CustomerRow[] };
      setRows(data.customers ?? []);
      setNotice(null);
    } catch {
      setNotice("Could not load customers.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        districtCode,
        sanctionedLoadKw: Number(sanctionedLoadKw) || undefined
      })
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice(data.error ?? "Unable to save customer.");
      return;
    }
    setName("");
    setPhone("");
    await load();
  }

  return (
    <PageShell>
      <section className="border-b border-[var(--border)] bg-[#08162E] text-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FFD43B]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>EPC CRM</span>
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold">
            Customer Directory
          </h1>
          <p className="mt-1 text-sm text-[#CBD5E1]">
            Organization-isolated residential &amp; commercial leads with sanctioned load metadata.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        <form onSubmit={onCreate} className="card-surface space-y-4 p-5 lg:col-span-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
            Add Customer
          </h2>
          <div>
            <label htmlFor="c-name" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Name
            </label>
            <input
              id="c-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
            />
          </div>
          <div>
            <label htmlFor="c-phone" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Phone (WhatsApp)
            </label>
            <input
              id="c-phone"
              required
              placeholder="+880 17..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="c-dist" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                District
              </label>
              <select
                id="c-dist"
                value={districtCode}
                onChange={(e) => setDistrictCode(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm text-[var(--ink)]"
              >
                {BD_DISTRICTS.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="c-kw" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Load (kW)
              </label>
              <input
                id="c-kw"
                type="number"
                min={0}
                step={0.5}
                value={sanctionedLoadKw}
                onChange={(e) => setSanctionedLoadKw(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] text-sm font-bold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Save customer
          </button>
        </form>

        <div className="card-surface p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
              Saved customers ({rows.length})
            </h2>
            <Link href="/dashboard" className="text-xs font-semibold text-[var(--primary)] hover:underline">
              Back to dashboard
            </Link>
          </div>
          {notice && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-[var(--solar)]/40 bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--solar-text)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}
          {rows.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">No customer records loaded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs text-[var(--ink-muted)]">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 px-3">Phone</th>
                    <th className="py-2 px-3">District</th>
                    <th className="py-2 pl-3 text-right">Sanctioned kW</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[var(--border)]">
                      <td className="py-2.5 pr-3 font-medium text-[var(--ink)]">{r.name}</td>
                      <td className="py-2.5 px-3 font-mono text-xs text-[var(--ink-muted)]">{r.phone}</td>
                      <td className="py-2.5 px-3 capitalize text-[var(--ink-muted)]">{r.districtCode ?? "—"}</td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums">{r.sanctionedLoadKw ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
