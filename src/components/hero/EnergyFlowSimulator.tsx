"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Zap,
  ZapOff,
  Sun,
  BatteryCharging,
  Fan,
  Lightbulb,
  Wifi,
  Laptop,
  Smartphone,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProviders";
import { formatHoursMinutes, formatNumber } from "@/lib/format";

interface DemoAppliance {
  id: string;
  labelEn: string;
  labelBn: string;
  watts: number;
  count: number;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  defaultOn: boolean;
}

/**
 * Verified sol_1 real hardware profile:
 * 2 AC fans (75W * 1.08 * 2 = 162W) + 4 LEDs (48W) + 1 Router (12W) + 1 Laptop (65W) + 2 Phones (16W) = 303W
 * Battery: 12V * 120Ah * 0.86 health * 0.70 DoD * 0.88 inverter eff = 762.85 Wh usable -> 2.52h (2h 31m)
 * Shedding 1 Laptop (65W) -> 238W -> 3.21h (3h 12m)!
 */
const USABLE_WH = 12 * 120 * 0.86 * 0.7 * 0.88;

const DEMO_APPLIANCES: DemoAppliance[] = [
  { id: "fans", labelEn: "2× AC Ceiling Fans", labelBn: "২× সিলিং ফ্যান", watts: 162, count: 2, icon: Fan, defaultOn: true },
  { id: "lights", labelEn: "4× LED Lights", labelBn: "৪× এলইডি লাইট", watts: 48, count: 4, icon: Lightbulb, defaultOn: true },
  { id: "router", labelEn: "Wi-Fi Router", labelBn: "ওয়াই-ফাই রাউটার", watts: 12, count: 1, icon: Wifi, defaultOn: true },
  { id: "laptop", labelEn: "Laptop", labelBn: "ল্যাপটপ", watts: 65, count: 1, icon: Laptop, defaultOn: true },
  { id: "phones", labelEn: "2× Phone Chargers", labelBn: "২× ফোন চার্জার", watts: 16, count: 2, icon: Smartphone, defaultOn: true }
];

export function EnergyFlowSimulator() {
  const { t, locale } = useApp();
  const [gridCut, setGridCut] = useState(false);
  const [solarActive, setSolarActive] = useState(true);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DEMO_APPLIANCES.map((a) => [a.id, a.defaultOn]))
  );
  const [inView, setInView] = useState(true);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const totalWatts = useMemo(
    () => DEMO_APPLIANCES.reduce((sum, a) => sum + (enabled[a.id] ? a.watts : 0), 0),
    [enabled]
  );

  const solarWatts = solarActive ? 185 : 0;
  const backupHours = totalWatts > 0 ? USABLE_WH / totalWatts : 0;
  const runtimeColor =
    totalWatts === 0
      ? "text-[#CBD5E1]"
      : backupHours >= 3.2
        ? "text-[#34D399]"
        : backupHours >= 2.2
          ? "text-[#FFD43B]"
          : "text-[#FB7185]";

  const flowPausedClass = inView ? "" : "pp-flow-paused";
  const toggleAppliance = (id: string) =>
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section
      ref={sectionRef}
      className="hero-grid-bg relative overflow-hidden border-b border-white/10 text-[#F8FAFC]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 lg:col-span-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD43B]/35 bg-[#FFD43B]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#FFD43B]">
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.hero.kicker}</span>
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F8FAFC] sm:text-5xl">
              {t.hero.title}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/bill-calculator"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#FFD43B] px-5 py-2.5 text-sm font-bold text-[#08162E] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#ffdc5e]"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/proposals/new"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-[#0F2142] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#17305d]"
              >
                <span>{t.hero.ctaSecondary}</span>
              </Link>
            </div>

            {/* Quick KPI strip */}
            <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
              <div>
                <div className="font-mono text-xl font-bold text-[#FFD43B] tabular-nums">100%</div>
                <div className="text-xs text-[#CBD5E1]">
                  {locale === "bn" ? "নেট মিটারিং ক্যাপ" : "Net-metering cap"}
                </div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-[#34D399] tabular-nums">64</div>
                <div className="text-xs text-[#CBD5E1]">
                  {locale === "bn" ? "জেলার সৌর ডেটা" : "BD districts PSH"}
                </div>
              </div>
              <div>
                <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums whitespace-nowrap sm:text-xl">৳4.63–17.35</div>
                <div className="text-xs text-[#CBD5E1]">
                  {locale === "bn" ? "BERC স্ল্যাব হার" : "BERC LT-A slabs"}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive Energy Flow Simulator */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/15 bg-[#0F2142]/95 p-5 shadow-2xl sm:p-6">
              {/* Top Controls Bar */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-2.5 w-2.5 rounded-full ${
                      gridCut ? "bg-[#FB7185]" : "bg-[#34D399]"
                    }`}
                  />
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
                    {gridCut ? t.hero.gridOffline : t.hero.gridOnline}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSolarActive((prev) => !prev)}
                    aria-pressed={solarActive}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      solarActive
                        ? "border-[#FFD43B]/60 bg-[#FFD43B]/15 text-[#FFD43B]"
                        : "border-white/15 bg-white/5 text-[#CBD5E1]"
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{solarActive ? "Solar ON" : "Night"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGridCut((prev) => !prev)}
                    aria-pressed={gridCut}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      gridCut
                        ? "bg-[#34D399] text-[#08162E] hover:bg-[#4ade80]"
                        : "bg-[#BE123C] text-white hover:bg-[#e11d48]"
                    }`}
                  >
                    {gridCut ? (
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ZapOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{gridCut ? t.hero.restoreGrid : t.hero.simulateGridCut}</span>
                  </button>
                </div>
              </div>

              {/* Animated SVG Topology */}
              <div className="relative rounded-xl border border-white/10 bg-[#08162E] p-3 sm:p-4">
                <svg
                  viewBox="0 0 640 240"
                  role="img"
                  aria-label="Interactive Bangladesh household energy flow diagram between Grid, Rooftop Solar, Battery IPS, and Appliances"
                  className="h-auto w-full"
                >
                  {/* Grid -> Inverter/Home */}
                  <line
                    x1="120"
                    y1="62"
                    x2="295"
                    y2="120"
                    stroke={gridCut ? "#475569" : "#60A5FA"}
                    strokeWidth="3"
                    strokeLinecap="round"
                    className={gridCut ? "" : `pp-flow-line ${flowPausedClass}`}
                    opacity={gridCut ? 0.35 : 0.95}
                  />
                  {/* Solar -> Inverter/Battery */}
                  <line
                    x1="120"
                    y1="178"
                    x2="295"
                    y2="120"
                    stroke={solarActive ? "#FFD43B" : "#475569"}
                    strokeWidth="3"
                    strokeLinecap="round"
                    className={solarActive ? `pp-flow-line ${flowPausedClass}` : ""}
                    opacity={solarActive ? 0.95 : 0.3}
                  />
                  {/* Battery -> Inverter */}
                  <line
                    x1="320"
                    y1="158"
                    x2="320"
                    y2="122"
                    stroke={gridCut && totalWatts > 0 ? "#FB7185" : "#34D399"}
                    strokeWidth="3"
                    strokeLinecap="round"
                    className={totalWatts > 0 ? `pp-flow-line-slow ${flowPausedClass}` : ""}
                  />
                  {/* Inverter -> Home Load */}
                  <line
                    x1="345"
                    y1="120"
                    x2="510"
                    y2="120"
                    stroke={totalWatts === 0 ? "#475569" : gridCut ? "#FFD43B" : "#34D399"}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className={totalWatts > 0 ? `pp-flow-line ${flowPausedClass}` : ""}
                  />

                  {/* Utility Grid Node */}
                  <g transform="translate(20, 30)">
                    <rect
                      width="115"
                      height="64"
                      rx="12"
                      fill="#0F2142"
                      stroke={gridCut ? "#FB7185" : "#60A5FA"}
                      strokeWidth="1.8"
                    />
                    <text x="57.5" y="27" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="600">
                      {locale === "bn" ? "জাতীয় গ্রিড" : "DPDC / GRID"}
                    </text>
                    <text
                      x="57.5"
                      y="48"
                      textAnchor="middle"
                      fill={gridCut ? "#FB7185" : "#60A5FA"}
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {gridCut ? "0 W CUT" : `${Math.max(0, totalWatts - solarWatts)} W`}
                    </text>
                  </g>

                  {/* Solar Node */}
                  <g transform="translate(20, 146)">
                    <rect
                      width="115"
                      height="64"
                      rx="12"
                      fill="#0F2142"
                      stroke={solarActive ? "#FFD43B" : "#475569"}
                      strokeWidth="1.8"
                    />
                    <text x="57.5" y="27" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="600">
                      {locale === "bn" ? "ছাদ সোলার" : "ROOFTOP PV"}
                    </text>
                    <text
                      x="57.5"
                      y="48"
                      textAnchor="middle"
                      fill={solarActive ? "#FFD43B" : "#94A3B8"}
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {solarWatts} W
                    </text>
                  </g>

                  {/* Center Hybrid Inverter */}
                  <g transform="translate(274, 86)">
                    <rect
                      width="92"
                      height="52"
                      rx="12"
                      fill="#164BE8"
                      stroke="#93C5FD"
                      strokeWidth="1.5"
                    />
                    <text x="46" y="24" textAnchor="middle" fill="#E0E7FF" fontSize="10" fontWeight="600">
                      INVERTER
                    </text>
                    <text x="46" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="monospace">
                      88% EFF
                    </text>
                  </g>

                  {/* Battery Node */}
                  <g transform="translate(248, 158)">
                    <rect
                      width="144"
                      height="62"
                      rx="12"
                      fill="#0F2142"
                      stroke={gridCut ? "#FFD43B" : "#34D399"}
                      strokeWidth="1.8"
                    />
                    <text x="72" y="25" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontWeight="600">
                      {locale === "bn" ? "১২V ১২০Ah আইপিএস" : "12V 120Ah BATTERY"}
                    </text>
                    <text
                      x="72"
                      y="46"
                      textAnchor="middle"
                      fill={gridCut ? "#FFD43B" : "#34D399"}
                      fontSize="12.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {formatNumber(USABLE_WH, locale, 1)} Wh usable
                    </text>
                  </g>

                  {/* Home Load Node */}
                  <g transform="translate(492, 82)">
                    <rect
                      width="128"
                      height="76"
                      rx="12"
                      fill="#0F2142"
                      stroke={totalWatts === 0 ? "#475569" : gridCut ? "#FFD43B" : "#34D399"}
                      strokeWidth="1.8"
                    />
                    <text x="64" y="26" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="600">
                      {t.hero.loadLabel}
                    </text>
                    <text
                      x="64"
                      y="50"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="17"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      {formatNumber(totalWatts, locale, 0)} W
                    </text>
                    <text x="64" y="66" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
                      {gridCut ? "ON IPS BACKUP" : "GRID + PV"}
                    </text>
                  </g>
                </svg>
              </div>

              {/* Live Readout Cards */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#08162E] p-3">
                  <div className="text-[11px] font-medium text-[#CBD5E1]">{t.hero.loadLabel}</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#F8FAFC] tabular-nums">
                    {formatNumber(totalWatts, locale, 0)} W
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#08162E] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#CBD5E1]">
                    <BatteryCharging className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                    <span>{t.hero.runtimeLabel}</span>
                  </div>
                  <div className={`mt-1 font-mono text-xl font-bold tabular-nums ${runtimeColor}`}>
                    {totalWatts > 0 ? formatHoursMinutes(backupHours, locale) : "—"}
                  </div>
                </div>
                <div className="col-span-2 rounded-xl border border-white/10 bg-[#08162E] p-3 sm:col-span-1">
                  <div className="text-[11px] font-medium text-[#CBD5E1]">{t.hero.solarYieldLabel}</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#FFD43B] tabular-nums">
                    {solarActive ? "0.75 kWh/d" : "0 kWh/d"}
                  </div>
                </div>
              </div>

              {/* Interactive Appliance Shedding Switches */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs text-[#CBD5E1]">
                  <span>{locale === "bn" ? "যন্ত্রপাতি চালু/বন্ধ করে রানটাইম দেখুন:" : "Toggle appliances to shed load live:"}</span>
                  <span className="font-mono text-[#FFD43B]">{t.hero.tipShedLaptop}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {DEMO_APPLIANCES.map((app) => {
                    const Icon = app.icon;
                    const active = Boolean(enabled[app.id]);
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => toggleAppliance(app.id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? "border-[#FFD43B]/60 bg-[#FFD43B]/15 text-[#F8FAFC]"
                            : "border-white/15 bg-white/5 text-[#94A3B8] line-through"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === "bn" ? app.labelBn : app.labelEn}</span>
                        <span className="font-mono text-[11px] opacity-80">{app.watts}W</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-[11px] text-[#94A3B8]">{t.hero.sol1Note}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
