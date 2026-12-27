"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, AlertCircle } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";

export default function RegisterPage() {
  const { locale } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, orgName: orgName || undefined, email, password })
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not create account.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
              {locale === "bn" ? "নতুন EPC ওয়ার্কস্পেস" : "New EPC Workspace"}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--ink)]">
              {locale === "bn" ? "ফ্রি অ্যাকাউন্ট খুলুন" : "Create your EPC workspace"}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {locale === "bn"
                ? "মাল্টি-টেন্যান্ট প্রাইসবুক, কাস্টমার রেকর্ড ও ব্র্যান্ডেড সোলার PDF কোটেশন।"
                : "Get isolated multi-tenant storage for customers, SKU pricing, and shareable PDF proposals."}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Your name
              </label>
              <input
                id="reg-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-org" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Company / EPC name
              </label>
              <input
                id="reg-org"
                placeholder="e.g., Surya Bangla Energy EPC"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Work email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Password (min 8 chars)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[var(--outage)]/30 bg-[var(--outage-soft)] px-3 py-2.5 text-xs text-[var(--outage)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? "Creating..." : "Create workspace"}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--ink-muted)]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--primary)] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
