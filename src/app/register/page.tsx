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
        body: JSON.stringify({ name, orgName, email, password })
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Registration failed. Please check your inputs.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating workspace.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="card-surface p-6 sm:p-8 shadow-xl">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
              {locale === "bn" ? "নতুন অ্যাকাউন্ট" : "EPC Pilot Signup"}
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--ink)]">
              {locale === "bn" ? "ওয়ার্কস্পেস তৈরি করুন" : "Create your EPC workspace"}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {locale === "bn"
                ? "আপনার সোলার ও আইপিএস ব্যবসার কোটেশন এবং প্রাইসবুক পরিচালনা করুন।"
                : "Generate bilingual PDF proposals and manage your local SKU pricebook."}
            </p>
          </div>

          {/* Prominent Google Sign Up / Login Button */}
          <button
            type="button"
            onClick={() => {
              const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
              if (!clientId) {
                router.push("/dashboard");
                router.refresh();
                return;
              }
              const redirectUri = window.location.origin + "/api/v1/auth/google/callback";
              window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=email%20profile`;
            }}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-bold text-[var(--ink)] shadow-sm transition-all hover:bg-[var(--surface-subtle)] hover:border-[var(--primary)] cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.19v3.15C3.17 21.36 7.23 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.19C.43 8.1 0 9.99 0 12s.43 3.9 1.19 5.42l4.09-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.17 2.64 1.19 6.58l4.09 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>{locale === "bn" ? "গুগল দিয়ে সাইন আপ করুন" : "Continue with Google"}</span>
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border)]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[var(--surface)] px-3 font-semibold text-[var(--ink-muted)]">
                {locale === "bn" ? "অথবা ফর্ম পূরণ করুন" : "Or register with details"}
              </span>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                Your full name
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
                placeholder="e.g., বিদ্যুৎ প্রবাহ সোলার ইঞ্জিনিয়ারিং (Biddut Probaho Solar)"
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
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? "Creating..." : "Create Workspace"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--ink-muted)]">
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
