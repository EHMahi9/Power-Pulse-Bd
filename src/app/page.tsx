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
  Zap,
  TrendingUp,
  Activity,
  Globe2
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
      accent: "bg-[#164BE8]/15 text-[#164BE8] dark:bg-[#3B82F6]/20 dark:text-[#60A5FA]",
      glowColor: "group-hover:border-[#164BE8]/50 group-hover:shadow-[0_12px_30px_-10px_rgba(22,75,232,0.18)]"
    },
    {
      href: "/ips-planner",
      icon: BatteryCharging,
      badge: locale === "bn" ? "৩–৫ ঘণ্টা লক্ষ্য" : "Load-Shedding Optimizer",
      title: t.ips.title,
      desc: t.ips.subtitle,
      accent: "bg-[#047857]/15 text-[#047857] dark:bg-[#34D399]/20 dark:text-[#34D399]",
      glowColor: "group-hover:border-[#047857]/50 group-hover:shadow-[0_12px_30px_-10px_rgba(4,120,87,0.18)]"
    },
    {
      href: "/solar-roi",
      icon: Sun,
      badge: locale === "bn" ? "১০০% নেট মিটারিং" : "100% Cap · 64 Districts",
      title: t.solar.title,
      desc: t.solar.subtitle,
      accent: "bg-[#FFD43B]/30 text-[#B45309] dark:bg-[#FFD43B]/20 dark:text-[#FFD43B]",
      glowColor: "group-hover:border-[#FFD43B]/60 group-hover:shadow-[0_12px_30px_-10px_rgba(255,212,59,0.22)]"
    },
    {
      href: "/outages",
      icon: Radio,
      badge: locale === "bn" ? "কমিউনিটি রিপোর্ট" : "Community Feed",
      title: t.outages.title,
      desc: t.outages.subtitle,
      accent: "bg-[#BE123C]/15 text-[#BE123C] dark:bg-[#FB7185]/20 dark:text-[#FB7185]",
      glowColor: "group-hover:border-[#BE123C]/50 group-hover:shadow-[0_12px_30px_-10px_rgba(190,18,60,0.18)]"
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
      {/* Live Energy Pulse Ticker Bar */}
      <div className="border-b border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap text-[var(--ink-muted)]">
            <span className="inline-flex h-2 w-2 shrink-0 animate-ping rounded-full bg-[var(--energy)]" />
            <span className="font-semibold text-[var(--ink)]">
              {locale === "bn" ? "বিদ্যুৎ প্রবাহ লাইভ:" : "Energy Pulse Live:"}
            </span>
            <span>
              {locale === "bn"
                ? "৬৪ জেলায় ১০০% নেট-মিটারিং এবং BERC LT-A স্ল্যাব আপডেট সক্রিয়"
                : "100% Net-Metering cap & BERC LT-A versioned tariff rules active across 64 districts"}
            </span>
          </div>
          <div className="hidden shrink-0 items-center gap-4 font-mono font-medium md:flex text-[var(--ink)]">
            <span className="inline-flex items-center gap-1">
              <Activity className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>99.9% Math Accuracy</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Globe2 className="h-3.5 w-3.5 text-[var(--energy)]" />
              <span>Bangladesh Power Grid</span>
            </span>
          </div>
        </div>
      </div>

      <EnergyFlowSimulator />

      {/* Core Free Tools Section */}
      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_40%_at_50%_10%,var(--surface-subtle),transparent)] pointer-events-none" />

        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)]/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--primary)] mb-3">
              <Zap className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "ঘরের জন্য ফ্রি টুলকিট" : "Free Household Toolkit"}</span>
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-5xl">
              {locale === "bn"
                ? "বাংলাদেশের বিদ্যুৎ হিসাব, সোলার ও আইপিএস — এক প্ল্যাটফর্মে"
                : "Bangladesh energy math that actually matches your bill"}
            </h2>
          </div>
          <p className="max-w-md text-base text-[var(--ink-muted)]">
            {locale === "bn"
              ? "কোনো লগইন ছাড়াই ব্যবহার করুন। BERC LT-A স্ল্যাব, প্রিপেইড রিবেট এবং ১০০% নেট মিটারিং নিয়ম অনুযায়ী তৈরি।"
              : "No account required. Versioned BERC LT-A tariffs, inductive fan loads, seasonal PSH, and 100% net-metering rules."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className={`card-surface group flex flex-col justify-between gap-6 p-6 transition-all duration-300 hover:-translate-y-1.5 ${tool.glowColor}`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-110 ${tool.accent}`}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--ink-muted)]">
                      {tool.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)] group-hover:text-[var(--primary)] transition-colors">
                      {tool.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {tool.desc}
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] pt-3 border-t border-[var(--border)]">
                  <span>{locale === "bn" ? "টুলটি খুলুন" : "Open tool"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* B2B Proposal Studio Spotlight */}
      <section className="relative border-y border-[var(--border)] bg-[var(--surface)] overflow-hidden py-20">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-[var(--primary)]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--energy)]/30 bg-[var(--energy-soft)] px-3.5 py-1 text-xs font-bold text-[var(--energy)] shadow-sm">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>{t.proposals.studioBadge}</span>
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-5xl">
              {locale === "bn"
                ? "এক্সেল নয় — ২ মিনিটে প্রফেশনাল সোলার কোটেশন তৈরি করুন"
                : "Turn rooftop leads into bilingual PDF proposals in 2 minutes"}
            </h2>
            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
              {t.proposals.subtitle}
            </p>
            <ul className="space-y-3.5 text-sm sm:text-base text-[var(--ink)]">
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
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--energy)]/20 text-[var(--energy)]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href="/proposals/new"
                className="inline-flex min-h-[50px] items-center gap-2.5 rounded-xl bg-[var(--primary)] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/25 transition-all hover:bg-[var(--primary-hover)] hover:-translate-y-0.5"
              >
                <span>{locale === "bn" ? "প্রপোজাল স্টুডিও চালু করুন" : "Launch Proposal Studio"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="card-surface overflow-hidden p-6 sm:p-8 shadow-xl transition-all hover:border-[var(--primary)]/40">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-5">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                    Sample Solar EPC Quote
                  </div>
                  <div className="mt-1 font-[family-name:var(--font-display)] text-xl font-extrabold text-[var(--ink)]">
                    5.0 kWp On-Grid Net-Metering System
                  </div>
                </div>
                <span className="rounded-xl bg-[#FFD43B] px-3 py-1 font-mono text-xs font-extrabold text-[#08162E] shadow-sm">
                  EN + BN PDF
                </span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                  <div className="text-xs font-medium text-[var(--ink-muted)]">Est. Monthly Yield</div>
                  <div className="mt-1.5 font-mono text-xl font-extrabold text-[var(--ink)] tabular-nums">585 kWh</div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                  <div className="text-xs font-medium text-[var(--ink-muted)]">Annual Savings</div>
                  <div className="mt-1.5 font-mono text-xl font-extrabold text-[var(--energy)] tabular-nums">৳88,400</div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                  <div className="text-xs font-medium text-[var(--ink-muted)]">Payback Band</div>
                  <div className="mt-1.5 font-mono text-xl font-extrabold text-[var(--ink)] tabular-nums">3.4–4.2 yr</div>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--ink-muted)]">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--energy)]" aria-hidden="true" />
                <span className="leading-relaxed">
                  Verified scenario projection based on 100% sanctioned-load net-metering cap and versioned BERC LT-A tariffs.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)]/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--primary)] mb-3">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{t.nav.pricing}</span>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-5xl">
            {t.pricing.title}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[var(--ink-muted)]">{t.pricing.subtitle}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`card-surface flex flex-col justify-between p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1 ${
                plan.featured ? "ring-2 ring-[var(--primary)] shadow-xl bg-[var(--surface)]" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
                    {plan.name}
                  </h3>
                  {plan.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD43B] px-3 py-1 text-xs font-extrabold text-[#08162E] shadow-sm">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">{plan.sub}</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[var(--ink-muted)]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--energy)]" aria-hidden="true" />
                      <span className="leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.href}
                className={`mt-8 inline-flex min-h-[46px] items-center justify-center rounded-xl px-4 text-sm font-bold transition-all ${
                  plan.featured
                    ? "bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20 hover:bg-[var(--primary-hover)]"
                    : "border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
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
