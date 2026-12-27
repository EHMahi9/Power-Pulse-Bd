"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  Users,
  Package,
  ClipboardCheck,
  LogOut,
  ArrowRight,
  Database
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { formatBdt } from "@/lib/format";

interface MeResponse {
  authenticated: boolean;
  dbConfigured: boolean;
  user?: { id: string; name: string; email: string };
  org?: { id: string; name: string; plan: string; slug: string };
  role?: string;
}

interface SavedProposal {
  id: string;
  shareSlug: string;
  totalBdt: number;
  status: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { locale } = useApp();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [proposals, setProposals] = useState<SavedProposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/v1/auth/me");
        const data = (await res.json()) as MeResponse;
        setMe(data);
        if (data.authenticated) {
          const pRes = await fetch("/api/v1/proposals");
          if (pRes.ok) {
            const pData = (await pRes.json()) as { proposals?: SavedProposal[] };
            setProposals(pData.proposals ?? []);
          }
        }
      } catch {
        setMe({ authenticated: false, dbConfigured: false });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    setMe({ authenticated: false, dbConfigured: Boolean(me?.dbConfigured) });
    setProposals([]);
  }

  return (
    <PageShell>
      <section className="border-b border-[var(--border)] bg-[#08162E] text-[#F8FAFC]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-10 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FFD43B]">
              {me?.org ? `${me.org.name} · ${me.org.plan}` : "B2B EPC Workspace"}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold">
              {me?.user ? `Welcome, ${me.user.name}` : "EPC Operations Hub"}
            </h1>
          </div>
          {me?.authenticated && (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-[#0F2142] px-4 py-2 text-sm font-semibold text-white hover:bg-[#17305d] cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {!loading && !me?.dbConfigured && (
          <div className="card-surface flex items-start gap-3 border-l-4 border-l-[var(--solar)] p-5">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-[var(--solar-text)]" aria-hidden="true" />
            <div className="text-sm">
              <strong className="text-[var(--ink)]">Database not connected yet (demo preview mode).</strong>
              <p className="mt-1 text-[var(--ink-muted)]">
                Add <code className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-xs">DATABASE_URL</code> (Neon PostgreSQL) in Vercel / <code className="font-mono text-xs">.env.local</code> and run <code className="font-mono text-xs">npm run db:push</code> to unlock persistent accounts, saved proposals, and CRM records.
              </p>
            </div>
          </div>
        )}

        {!loading && me?.dbConfigured && !me.authenticated && (
          <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                Sign in to access your organization data
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                Your customers, SKU margins, and saved proposals are isolated per organization.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/login"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-sm font-semibold text-[var(--ink)]"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white"
              >
                Create workspace
              </Link>
            </div>
          </div>
        )}

        {/* Quick Workspace Tiles */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/proposals/new", icon: FileSpreadsheet, title: "Proposal Studio", desc: "Build bilingual PDF quotes" },
            { href: "/customers", icon: Users, title: "Customers", desc: "Manage site loads & phones" },
            { href: "/catalog", icon: Package, title: "SKU Pricebook", desc: "Panels, inverters & batteries" },
            { href: "/sreda-checklist", icon: ClipboardCheck, title: "SREDA Checklist", desc: "100% net-metering readiness" }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="card-surface group flex flex-col justify-between gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]/50"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-[family-name:var(--font-display)] font-bold text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{item.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                  Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Saved Proposals */}
        <div className="card-surface p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
              Saved proposals
            </h2>
            <Link
              href="/proposals/new"
              className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white"
            >
              + New proposal
            </Link>
          </div>
          {proposals.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No saved proposals yet. Create one in the Proposal Studio to generate a shareable link.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs text-[var(--ink-muted)]">
                    <th className="py-2 pr-3">Share Link</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Total</th>
                    <th className="py-2 pl-3 text-right">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {proposals.map((p) => (
                    <tr key={p.id} className="border-b border-[var(--border)]">
                      <td className="py-2.5 pr-3">
                        <Link
                          href={`/q/${p.shareSlug}`}
                          className="font-mono text-xs font-semibold text-[var(--primary)] hover:underline"
                        >
                          /q/{p.shareSlug}
                        </Link>
                      </td>
                      <td className="py-2.5 px-3 text-xs capitalize text-[var(--ink-muted)]">{p.status}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                        {formatBdt(p.totalBdt, locale)}
                      </td>
                      <td className="py-2.5 pl-3 text-right text-xs text-[var(--ink-muted)]">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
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
