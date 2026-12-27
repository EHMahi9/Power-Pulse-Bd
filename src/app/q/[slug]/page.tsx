"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, Zap, ShieldCheck, AlertCircle } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { formatBdt } from "@/lib/format";

interface PublicProposalDTO {
  shareSlug: string;
  orgName: string;
  orgPhone?: string | null;
  customerName?: string | null;
  tariffVersion: string;
  locale: "en" | "bn";
  totalBdt: number;
  status: string;
  createdAt: string;
  snapshot?: {
    systemKw?: number;
    monthlyGenerationKwh?: number;
    monthlySavingsBdt?: number;
    paybackRange?: [number, number];
    items?: Array<{ label: string; quantity: number; unitSellBdt?: number }>;
  };
}

export default function PublicProposalPage() {
  const params = useParams<{ slug: string }>();
  const { locale } = useApp();
  const [proposal, setProposal] = useState<PublicProposalDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/v1/proposals/${encodeURIComponent(params.slug)}`);
        if (!res.ok) {
          const d = (await res.json()) as { error?: string };
          setError(d.error ?? "Proposal not found.");
          return;
        }
        const data = (await res.json()) as { proposal?: PublicProposalDTO };
        setProposal(data.proposal ?? null);
      } catch {
        setError("Unable to load proposal.");
      } finally {
        setLoading(false);
      }
    })();
  }, [params.slug]);

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {loading && <div className="card-surface p-8 text-sm text-[var(--ink-muted)]">Loading proposal...</div>}

        {!loading && error && (
          <div className="card-surface flex items-start gap-3 p-8">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--outage)]" aria-hidden="true" />
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                Proposal unavailable
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">{error}</p>
              <Link
                href="/proposals/new"
                className="mt-4 inline-flex rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white"
              >
                Create a new quote
              </Link>
            </div>
          </div>
        )}

        {!loading && proposal && (
          <article className="print-break-avoid rounded-2xl border border-[#CBD5E1] bg-white p-6 text-[#0B1736] shadow-lg sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#08162E] pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#08162E] text-[#FFD43B]">
                  <Zap className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#08162E]">
                    {proposal.orgName}
                  </h1>
                  <p className="text-xs text-[#475569]">
                    {proposal.orgPhone ?? "Verified PowerPulse BD EPC"} · Tariff: {proposal.tariffVersion}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-[#FFD43B] px-3.5 py-2 text-xs font-bold text-[#08162E] cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print / Save PDF
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] p-3">
                <div className="text-xs text-[#475569]">Customer</div>
                <div className="mt-1 font-bold text-[#0B1736]">{proposal.customerName ?? "Client"}</div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] p-3">
                <div className="text-xs text-[#475569]">System Size</div>
                <div className="mt-1 font-mono font-bold tabular-nums">
                  {proposal.snapshot?.systemKw ?? "—"} kWp
                </div>
              </div>
              <div className="col-span-2 rounded-xl border border-[#164BE8]/25 bg-[#164BE8]/5 p-3 sm:col-span-1">
                <div className="text-xs font-semibold text-[#164BE8]">Total Quote</div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[#0B1736] tabular-nums">
                  {formatBdt(proposal.totalBdt, locale)}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] px-3.5 py-2.5 text-xs text-[#475569]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
              <span>
                Internal EPC cost and margin data are strictly stripped from this public client link. Scenario estimate only; verify site conditions before installation.
              </span>
            </div>
          </article>
        )}
      </div>
    </PageShell>
  );
}
