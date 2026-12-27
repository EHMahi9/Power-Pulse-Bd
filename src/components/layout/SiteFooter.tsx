"use client";

import React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function SiteFooter() {
  const { t } = useApp();

  return (
    <footer className="no-print border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#08162E] text-[#FFD43B]">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--ink)]">
                PowerPulse <span className="text-[var(--primary)]">BD</span>
              </span>
            </div>
            <p className="max-w-sm text-sm text-[var(--ink-muted)]">{t.footer.tagline}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <Link href="/bill-calculator" className="text-[var(--ink-muted)] hover:text-[var(--primary)]">
              {t.nav.billCalc}
            </Link>
            <Link href="/ips-planner" className="text-[var(--ink-muted)] hover:text-[var(--primary)]">
              {t.nav.ipsPlanner}
            </Link>
            <Link href="/solar-roi" className="text-[var(--ink-muted)] hover:text-[var(--primary)]">
              {t.nav.solarRoi}
            </Link>
            <Link href="/outages" className="text-[var(--ink-muted)] hover:text-[var(--primary)]">
              {t.nav.outages}
            </Link>
            <Link href="/proposals/new" className="text-[var(--ink-muted)] hover:text-[var(--primary)]">
              {t.nav.proposals}
            </Link>
            <Link href="/#pricing" className="text-[var(--ink-muted)] hover:text-[var(--primary)]">
              {t.nav.pricing}
            </Link>
          </div>

          <div className="space-y-2 text-xs text-[var(--ink-muted)]">
            <p>{t.footer.disclaimer}</p>
            <p>{t.footer.legacyNote}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
