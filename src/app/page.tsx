"use client";

import React from "react";
import Link from "next/link";
import {
  Calculator,
  BatteryCharging,
  Sun,
  Radio,
  FileSpreadsheet,
  Check,
  ArrowRight,
  ShieldCheck,
  Zap
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { EnergyFlowSimulator } from "@/components/hero/EnergyFlowSimulator";
import { useApp } from "@/components/providers/AppProviders";

export default function HomePage() {
  const { t, locale } = useApp();

  const tools = [
    {
      href: "/bill-calculator",
      icon: Calculator,
      badge: locale === "bn" ? "ফ্রি · লগইন ছাড়া" : "Free · No Login",
      title: t.bill.title,
      desc: t.bill.subtitle,
      accent: "bg-[#164BE8]/10 text-[#164BE8] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]"
    },
    {
      href: "/ips-planner",
      icon: BatteryCharging,
      badge: locale === "bn" ? "৩–৫ ঘণ্টা লক্ষ্য" : "Load-Shedding Optimizer",
      title: t.ips.title,
      desc: t.ips.subtitle,
      accent: "bg-[#047857]/10 text-[#047857] dark:bg-[#34D399]/15 dark:text-[#34D399]"
    },
    {
      href: "/solar-roi",
      icon: Sun,
      badge: locale === "bn" ? "১০০% নেট মিটারিং" : "100% Cap · 64 Districts",
      title: t.solar.title,
      desc: t.solar.subtitle,
      accent: "bg-[#FFD43B]/25 text-[#08162E] dark:bg-[#FFD43B]/15 dark:text-[#FFD43B]"
    },
    {
      href: "/outages",
      icon: Radio,
      badge: locale === "bn" ? "কমিউনিটি রিপোর্ট" : "Community Feed",
      title: t.outages.title,
      desc: t.outages.subtitle,
      accent: "bg-[#BE123C]/10 text-[#BE123C] dark:bg-[#FB7185]/15 dark:text-[#FB7185]"
    }
  ];

  const plans = [
    {
      name: t.pricing.householdTitle,
      price: t.pricing.householdPrice,
      sub: locale === "bn" ? "চিরকাল ফ্রি" : "Free forever",
      featured: false,
      cta: locale === "bn" ? "ক্যালকুলেটর খুলুন" : "Open Calculators",
      href: "/bill-calculator",
      features:
        locale === "bn"
          ? [
              "BERC LT-A বিল ও স্ল্যাব-ক্লিফ সতর্কতা",
              "IPS ব্যাকআপ ও লোড-শেডিং প্ল্যানার",
              "৬৪ জেলার ১০০% নেট মিটারিং ROI",
              "অজ্ঞাতনামা লোডশেডিং রিপোর্টিং"
            ]
          : [
              "BERC LT-A bill & slab-cliff warnings",
              "IPS survival & load-shedding optimizer",
              "64-district 100% net-metering ROI",
              "Anonymous outage reporting"
            ]
    },
    {
      name: t.pricing.soloTitle,
      price: locale === "bn" ? "৳১,৪৯৯" : "৳1,499",
      sub: locale === "bn" ? "/মাস (~$12)" : "/mo (~$12)",
      featured: false,
      cta: locale === "bn" ? "ডেমো স্টুডিও দেখুন" : "Try Proposal Studio",
      href: "/proposals/new",
      features:
        locale === "bn"
          ? [
              "১ জন ব্যবহারকারী",
              "মাসে ২০টি ব্র্যান্ডেড EN/BN PDF কোট",
              "হোয়াটসঅ্যাপ শেয়ার লিংক",
              "কাস্টমার রেকর্ড ও মার্জিন হিসাব"
            ]
          : [
              "1 seat included",
              "20 branded EN/BN PDF quotes / month",
              "1-tap WhatsApp summary share",
              "Customer records & margin calculator"
            ]
    },
    {
      name: t.pricing.businessTitle,
      price: locale === "bn" ? "৳৪,৯৯৯" : "৳4,999",
      sub: locale === "bn" ? "/মাস (~$41)" : "/mo (~$41)",
      featured: true,
      cta: locale === "bn" ? "পাইলট শুরু করুন" : "Start EPC Pilot",
      href: "/proposals/new",
      features:
        locale === "bn"
          ? [
              "৫ জন ব্যবহারকারী",
              "আনলিমিটেড PDF ও শেয়ার লিংক",
              "নিজস্ব প্যানেল/ব্যাটারি প্রাইসবুক",
              "কাস্টম লোগো ও বিকাশ পেমেন্ট নোট"
            ]
          : [
              "5 seats included",
              "Unlimited quotes & share links",
              "Custom local SKU pricebook",
              "Custom org branding & bKash notes"
            ]
    },
    {
      name: t.pricing.teamTitle,
      price: locale === "bn" ? "৳১২,৪৯৯" : "৳12,499",
      sub: locale === "bn" ? "/মাস (~$102)" : "/mo (~$102)",
      featured: false,
      cta: locale === "bn" ? "টিম প্ল্যান জানুন" : "Explore Team",
      href: "/proposals/new",
      features:
        locale === "bn"
          ? [
              "১৫ জন ব্যবহারকারী ও রোল কন্ট্রোল",
              "হোয়াইট-লেবেল অ্যাড-অন (৳২৫,০০০+)",
              "এপিআই ও ওয়েবসাইট ক্যালকুলেটর এমবেড",
              "অগ্রাধিকার সাপোর্ট"
            ]
          : [
              "15 seats with org RBAC approvals",
              "White-label add-on (৳25,000+/mo)",
              "API & embeddable quote widget",
              "Priority onboarding support"
            ]
    }
  ];

  return (
    <PageShell>
      <EnergyFlowSimulator />

      {/* Core Free Tools Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
              {locale === "bn" ? "ঘরের জন্য ফ্রি টুলকিট" : "Free Household Toolkit"}
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              {locale === "bn"
                ? "বাংলাদেশের বিদ্যুৎ হিসাব, সোলার ও আইপিএস — এক প্ল্যাটফর্মে"
                : "Bangladesh energy math that actually matches your bill"}
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--ink-muted)]">
            {locale === "bn"
              ? "কোনো লগইন ছাড়াই ব্যবহার করুন। BERC LT-A স্ল্যাব, প্রিপেইড রিবেট এবং ১০০% নেট মিটারিং নিয়ম অনুযায়ী তৈরি।"
              : "No account required. Versioned BERC LT-A tariffs, inductive fan loads, seasonal PSH, and 100% net-metering rules."}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="card-surface group flex flex-col justify-between gap-5 p-6 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]/50"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tool.accent}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--ink-muted)]">
                      {tool.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)] group-hover:text-[var(--primary)]">
                      {tool.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {tool.desc}
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
                  <span>{locale === "bn" ? "খুলুন" : "Open tool"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* B2B Proposal Studio Spotlight */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--energy)]/30 bg-[var(--energy-soft)] px-3 py-1 text-xs font-bold text-[var(--energy)]">
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.proposals.studioBadge}</span>
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
              {locale === "bn"
                ? "এক্সেল নয় — ২ মিনিটে প্রফেশনাল সোলার কোটেশন তৈরি করুন"
                : "Turn rooftop leads into bilingual PDF proposals in 2 minutes"}
            </h2>
            <p className="text-base text-[var(--ink-muted)]">
              {t.proposals.subtitle}
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--ink)]">
              {(locale === "bn"
                ? [
                    "বাংলা ও ইংরেজি প্রিন্ট-রেডি PDF (লাইট থিম লকড)",
                    "স্থানীয় প্যানেল/ইনভার্টার/LiFePO4 দাম ও মার্জিন হিসাব",
                    "হোয়াটসঅ্যাপে পাঠানোর জন্য এক-ক্লিক সামারি ও শেয়ার লিংক"
                  ]
                : [
                    "Always-light print-ready bilingual PDF (EN / BN)",
                    "Local SKU pricebook, margin %, discount & VAT math",
                    "1-tap WhatsApp summary formatted for Bangladeshi clients"
                  ]
              ).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--energy)]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/proposals/new"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--primary-hover)]"
            >
              <span>{locale === "bn" ? "প্রপোজাল স্টুডিও চালু করুন" : "Launch Proposal Studio"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="card-surface overflow-hidden p-6">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                    Sample Solar EPC Quote
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--ink)]">
                    5.0 kWp On-Grid Net-Metering System
                  </div>
                </div>
                <span className="rounded-lg bg-[#FFD43B] px-2.5 py-1 font-mono text-xs font-bold text-[#08162E]">
                  EN + BN PDF
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--ink-muted)]">Est. Monthly Yield</div>
                  <div className="mt-1 font-mono text-lg font-bold text-[var(--ink)] tabular-nums">585 kWh</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--ink-muted)]">Annual Savings</div>
                  <div className="mt-1 font-mono text-lg font-bold text-[var(--energy)] tabular-nums">৳88,400</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                  <div className="text-xs text-[var(--ink-muted)]">Payback Band</div>
                  <div className="mt-1 font-mono text-lg font-bold text-[var(--ink)] tabular-nums">3.4–4.2 yr</div>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink-muted)]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--energy)]" aria-hidden="true" />
                <span>
                  Verified scenario projection based on 100% sanctioned-load net-metering cap and versioned BERC LT-A tariffs.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
            {t.nav.pricing}
          </p>
          <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t.pricing.title}
          </h2>
          <p className="mt-2 text-base text-[var(--ink-muted)]">{t.pricing.subtitle}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`card-surface flex flex-col justify-between p-6 ${
                plan.featured ? "ring-2 ring-[var(--primary)]" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                    {plan.name}
                  </h3>
                  {plan.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD43B] px-2.5 py-0.5 text-[11px] font-bold text-[#08162E]">
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-extrabold text-[var(--ink)] tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">{plan.sub}</span>
                </div>
                <ul className="mt-5 space-y-2.5 text-sm text-[var(--ink-muted)]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--energy)]" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.href}
                className={`mt-6 inline-flex min-h-[42px] items-center justify-center rounded-xl px-4 text-sm font-bold transition-colors ${
                  plan.featured
                    ? "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]"
                    : "border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink)] hover:border-[var(--primary)]"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
