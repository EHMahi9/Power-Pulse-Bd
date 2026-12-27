"use client";

import React, { useMemo, useState } from "react";
import { ClipboardCheck, Printer, CheckSquare, Square, RotateCcw } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { SREDA_CHECKLIST, computeChecklistProgress } from "@/domain/sreda/checklist";

const CATEGORIES = ["All", "Technical", "Utility", "Documentation", "Inspection"] as const;

export default function SredaChecklistPage() {
  const { locale } = useApp();
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");

  const progress = useMemo(() => computeChecklistProgress(checked), [checked]);
  const visible = useMemo(
    () =>
      filter === "All"
        ? SREDA_CHECKLIST
        : SREDA_CHECKLIST.filter((i) => i.category === filter),
    [filter]
  );

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <PageShell>
      <section className="no-print border-b border-[var(--border)] bg-[#08162E] text-[#F8FAFC]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4 py-10 sm:px-6 lg:px-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD43B]/40 bg-[#FFD43B]/15 px-3 py-1 text-xs font-bold text-[#FFD43B]">
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SREDA SID &amp; 100% Net-Metering</span>
            </div>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold sm:text-4xl">
              {locale === "bn"
                ? "নেট মিটারিং ও স্রেডা (SID) প্রস্তুতি চেকলিস্ট"
                : "Net-Metering & SREDA SID Readiness Checklist"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#CBD5E1]">
              {locale === "bn"
                ? "ডিপিডিসি, ডেসকো, বিপিডিবি, নেসকো, ওজোপাডিকো ও পল্লী বিদ্যুতের ১০০% অনুমোদিত লোড ক্যাপ অনুযায়ী ধাপে ধাপে প্রস্তুতি।"
                : "Track every document, technical approval, and inspection needed for Bangladesh's 100% sanctioned-load net-metering guideline."}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setChecked(new Set())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-[#0F2142] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-4 py-2 text-xs font-bold text-[#08162E] cursor-pointer"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Packet
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {/* Progress Card */}
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {locale === "bn" ? "আবেদনের প্রস্তুতি" : "Application Readiness"}
              </div>
              <div className="mt-1 font-mono text-3xl font-extrabold text-[var(--ink)] tabular-nums">
                {progress.percent}%{" "}
                <span className="text-sm font-normal text-[var(--ink-muted)]">
                  ({progress.completed}/{progress.total})
                </span>
              </div>
            </div>
            <div className="no-print flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    filter === cat
                      ? "bg-[var(--primary)] text-white"
                      : "border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--energy)] transition-all"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>

        {/* Checklist Items */}
        <div className="space-y-3">
          {visible.map((item) => {
            const done = checked.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={done}
                onClick={() => toggle(item.id)}
                className={`card-surface flex w-full items-start gap-4 p-5 text-left transition-colors cursor-pointer ${
                  done ? "border-[var(--energy)]/50 bg-[var(--energy-soft)]" : "hover:border-[var(--primary)]/40"
                }`}
              >
                {done ? (
                  <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[var(--energy)]" aria-hidden="true" />
                ) : (
                  <Square className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                )}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                      {item.category}
                    </span>
                    <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                      {item.id}
                    </span>
                  </div>
                  <p className={`mt-1.5 text-sm font-medium ${done ? "line-through text-[var(--ink-muted)]" : "text-[var(--ink)]"}`}>
                    {locale === "bn" ? item.bn : item.en}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
