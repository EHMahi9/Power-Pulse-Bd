"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, Sun, Moon, Menu, X, Globe } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function SiteHeader() {
  const { t, theme, toggleTheme, locale, toggleLocale } = useApp();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navItems = [
    { href: "/bill-calculator", label: t.nav.billCalc },
    { href: "/ips-planner", label: t.nav.ipsPlanner },
    { href: "/solar-roi", label: t.nav.solarRoi },
    { href: "/outages", label: t.nav.outages },
    { href: "/proposals/new", label: t.nav.proposals },
    { href: "/sreda-checklist", label: locale === "bn" ? "SREDA" : "SREDA" },
    { href: "/dashboard", label: locale === "bn" ? "ড্যাশবোর্ড" : "Workspace" }
  ];

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#08162E] text-[#FFD43B] shadow-sm">
            <Zap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-[var(--ink)]">
            PowerPulse <span className="text-[var(--primary)]">BD</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--primary)] text-white"
                    : "text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.nav.langToggle}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span>{locale === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? t.nav.themeDark : t.nav.themeLight}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-[#FFD43B]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] lg:hidden cursor-pointer"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[var(--primary)] text-white"
                      : "text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
