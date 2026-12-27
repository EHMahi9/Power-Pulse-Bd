"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, AlertCircle } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";

export default function LoginPage() {
  const { locale } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Login failed. Please check your credentials.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
              {locale === "bn" ? "EPC ওয়ার্কস্পেস" : "EPC Workspace"}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--ink)]">
              {locale === "bn" ? "অ্যাকাউন্টে সাইন ইন করুন" : "Sign in to PowerPulse BD"}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {locale === "bn"
                ? "ক্যালকুলেটরগুলো ফ্রি — লগইন শুধুমাত্র প্রপোজাল, কাস্টমার ও প্রাইসবুক সংরক্ষণের জন্য।"
                : "Household calculators are free without login. Sign in to manage EPC proposals, customers, and SKUs."}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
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
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--ink-muted)]">
            New EPC team?{" "}
            <Link href="/register" className="font-semibold text-[var(--primary)] hover:underline">
              Create workspace
            </Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
