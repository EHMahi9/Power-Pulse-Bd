"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from "recharts";
import {
  Printer,
  Share2,
  Copy,
  Check,
  Plus,
  Trash2,
  ShieldCheck,
  Zap,
  FileSpreadsheet
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { BD_DISTRICTS, getDistrictByCode } from "@/domain/districts/bd-64";
import {
  computeProposalTotals,
  buildPaybackCashflow,
  buildWhatsappSummary
} from "@/domain/proposals/pricing";
import { calculateSolarBillOffset } from "@/domain/tariffs/berc-lta";
import { formatBdt, formatNumber } from "@/lib/format";

interface LineItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceBdt: number;
}

const DEFAULT_ITEMS: LineItem[] = [
  { id: "p1", name: "550W Tier-1 Bifacial Solar Panel", quantity: 9, unitPriceBdt: 17500 },
  { id: "p2", name: "5 kW On-Grid Net-Metering Inverter", quantity: 1, unitPriceBdt: 78000 },
  { id: "p3", name: "GI Mounting Structure, DC Cable & SPD", quantity: 1, unitPriceBdt: 46000 },
  { id: "p4", name: "Installation, Earthing & SREDA Net-Metering Setup", quantity: 1, unitPriceBdt: 28000 }
];

export default function ProposalStudioPage() {
  const { t, locale } = useApp();
  const [orgName, setOrgName] = useState("বিদ্যুৎ প্রবাহ সোলার ইঞ্জিনিয়ারিং (Biddut Probaho Solar)");
  const [orgPhone, setOrgPhone] = useState("+880 1700-000000");
  const [customerName, setCustomerName] = useState("Tanvir Ahmed");
  const [districtCode, setDistrictCode] = useState("dhaka");
  const [monthlyKwh, setMonthlyKwh] = useState(520);
  const [sanctionedLoadKw, setSanctionedLoadKw] = useState(5);
  const [systemKw, setSystemKw] = useState(4.95);
  const [billingMode, setBillingMode] = useState<"prepaid" | "postpaid">("postpaid");
  const [marginPct, setMarginPct] = useState(14);
  const [discountBdt, setDiscountBdt] = useState(10000);
  const [vatPct, setVatPct] = useState(0);
  const [items, setItems] = useState<LineItem[]>(DEFAULT_ITEMS);
  const [copied, setCopied] = useState<"wa" | "link" | null>(null);

  const district = getDistrictByCode(districtCode) ?? BD_DISTRICTS[0]!;
  const monthlyGenerationKwh = Math.round(systemKw * district.avgPsh * 0.75 * 30);

  const offset = useMemo(
    () => calculateSolarBillOffset(monthlyKwh, monthlyGenerationKwh, sanctionedLoadKw, billingMode),
    [monthlyKwh, monthlyGenerationKwh, sanctionedLoadKw, billingMode]
  );

  const totals = useMemo(
    () => computeProposalTotals({ items, marginPct, discountBdt, vatPct }),
    [items, marginPct, discountBdt, vatPct]
  );

  const annualSavings = Math.max(0, offset.monthlySavingsBdt * 12);
  const basePayback = annualSavings > 0 ? totals.totalBdt / annualSavings : 0;
  const paybackRange: [number, number] = [
    Math.round(basePayback * 0.88 * 10) / 10,
    Math.round(basePayback * 1.15 * 10) / 10
  ];

  const cashflow = useMemo(
    () => buildPaybackCashflow(annualSavings, totals.totalBdt, 4, 0.5, 10),
    [annualSavings, totals.totalBdt]
  );

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/solar-roi?district=${district.code}&kw=${systemKw}`
      : `https://power-pulse-bd.vercel.app/solar-roi?district=${district.code}&kw=${systemKw}`;

  const whatsappText = useMemo(
    () =>
      buildWhatsappSummary({
        orgName,
        customerName,
        systemKw,
        monthlySavingsBdt: Math.round(offset.monthlySavingsBdt),
        paybackRange,
        totalBdt: Math.round(totals.totalBdt),
        shareUrl,
        locale
      }),
    [orgName, customerName, systemKw, offset.monthlySavingsBdt, paybackRange, totals.totalBdt, shareUrl, locale]
  );

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `item_${Date.now()}`, name: "LiFePO4 Backup Battery Module", quantity: 1, unitPriceBdt: 65000 }
    ]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const copyText = async (text: string, mode: "wa" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(mode);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard unavailable.
    }
  };

  return (
    <PageShell>
      {/* Header Band */}
      <section className="no-print border-b border-[var(--border)] bg-[#08162E] text-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD43B]/40 bg-[#FFD43B]/15 px-3 py-1 text-xs font-bold text-[#FFD43B]">
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.proposals.studioBadge}</span>
              </div>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t.proposals.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#CBD5E1] sm:text-base">
                {t.proposals.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#FFD43B] px-4 py-2 text-sm font-bold text-[#08162E] hover:bg-[#ffdc5e] cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{t.proposals.downloadPdf}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#047857] px-4 py-2 text-sm font-bold text-white hover:bg-[#065f46]"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.proposals.shareWhatsapp}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Editor Controls (Hidden in Print) */}
        <div className="no-print space-y-6 lg:col-span-5">
          <div className="card-surface space-y-4 p-5">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
              {locale === "bn" ? "প্রতিষ্ঠান ও গ্রাহকের তথ্য" : "Organization & Client"}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="org-name" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.proposals.orgName}
                </label>
                <input
                  id="org-name"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="org-phone" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {locale === "bn" ? "ফোন / বিকাশ" : "Phone / WhatsApp"}
                </label>
                <input
                  id="org-phone"
                  value={orgPhone}
                  onChange={(e) => setOrgPhone(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="customer-name" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.proposals.customerName}
                </label>
                <input
                  id="customer-name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="district-sel" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.solar.district}
                </label>
                <select
                  id="district-sel"
                  value={districtCode}
                  onChange={(e) => setDistrictCode(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--primary)] focus:outline-none"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {locale === "bn" ? d.nameBn : d.nameEn} ({d.utility})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <label htmlFor="sys-kw" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  System kWp
                </label>
                <input
                  id="sys-kw"
                  type="number"
                  min={0.5}
                  max={50}
                  step={0.05}
                  value={systemKw}
                  onChange={(e) => setSystemKw(Math.max(0.5, Number(e.target.value) || 0.5))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="monthly-kwh" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  kWh / mo
                </label>
                <input
                  id="monthly-kwh"
                  type="number"
                  min={50}
                  max={10000}
                  value={monthlyKwh}
                  onChange={(e) => setMonthlyKwh(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="sanc-kw" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Load kW
                </label>
                <input
                  id="sanc-kw"
                  type="number"
                  min={1}
                  max={50}
                  value={sanctionedLoadKw}
                  onChange={(e) => setSanctionedLoadKw(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBillingMode("prepaid")}
                className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  billingMode === "prepaid"
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                }`}
              >
                {t.bill.prepaid}
              </button>
              <button
                type="button"
                onClick={() => setBillingMode("postpaid")}
                className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  billingMode === "postpaid"
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                }`}
              >
                {t.bill.postpaid}
              </button>
            </div>
          </div>

          {/* Line Items */}
          <div className="card-surface space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                {locale === "bn" ? "যন্ত্রপাতির তালিকা (SKU)" : "Equipment & Labor BOM"}
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5"
                >
                  <input
                    aria-label="Item description"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    className="col-span-12 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs text-[var(--ink)] sm:col-span-6"
                  />
                  <input
                    aria-label="Quantity"
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                    className="col-span-4 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs tabular-nums text-[var(--ink)] sm:col-span-2"
                  />
                  <input
                    aria-label="Unit cost BDT"
                    type="number"
                    min={0}
                    step={500}
                    value={item.unitPriceBdt}
                    onChange={(e) => updateItem(item.id, { unitPriceBdt: Math.max(0, Number(e.target.value) || 0) })}
                    className="col-span-6 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs tabular-nums text-[var(--ink)] sm:col-span-3"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.id)}
                    className="col-span-2 flex items-center justify-center rounded-md p-1.5 text-[var(--outage)] hover:bg-[var(--outage-soft)] sm:col-span-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <label htmlFor="margin-pct" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.proposals.marginPct}
                </label>
                <input
                  id="margin-pct"
                  type="number"
                  min={0}
                  max={60}
                  value={marginPct}
                  onChange={(e) => setMarginPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="discount-bdt" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.proposals.discount}
                </label>
                <input
                  id="discount-bdt"
                  type="number"
                  min={0}
                  step={1000}
                  value={discountBdt}
                  onChange={(e) => setDiscountBdt(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="vat-pct" className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.proposals.vatPct}
                </label>
                <input
                  id="vat-pct"
                  type="number"
                  min={0}
                  max={20}
                  value={vatPct}
                  onChange={(e) => setVatPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => copyText(whatsappText, "wa")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                {copied === "wa" ? <Check className="h-3.5 w-3.5 text-[var(--energy)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied === "wa" ? "Copied WhatsApp text" : "Copy WhatsApp Summary"}</span>
              </button>
              <button
                type="button"
                onClick={() => copyText(shareUrl, "link")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              >
                {copied === "link" ? <Check className="h-3.5 w-3.5 text-[var(--energy)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied === "link" ? "Link copied" : t.proposals.copyLink}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Live Print-Light Bilingual PDF Preview */}
        <div className="lg:col-span-7">
          <article className="print-break-avoid rounded-2xl border border-[#CBD5E1] bg-white p-6 text-[#0B1736] shadow-lg sm:p-8">
            {/* Branded Quote Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#08162E] pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#08162E] text-[#FFD43B]">
                  <Zap className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-extrabold text-[#08162E]">
                    {orgName}
                  </h2>
                  <p className="text-xs text-[#475569]">
                    {orgPhone} · {locale === "bn" ? district.nameBn : district.nameEn} ({district.utility})
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-md bg-[#FFD43B] px-2.5 py-1 font-mono text-xs font-bold text-[#08162E]">
                  {formatNumber(systemKw, locale, 2)} kWp {locale === "bn" ? "সোলার প্রস্তাব" : "SOLAR QUOTE"}
                </span>
                <p className="mt-1 text-xs text-[#475569]">
                  {locale === "bn" ? "গ্রাহক:" : "Prepared for:"} <strong>{customerName}</strong>
                </p>
              </div>
            </div>

            {/* Executive Summary KPIs */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] p-3">
                <div className="text-[11px] font-semibold text-[#475569]">
                  {locale === "bn" ? "মাসিক উৎপাদন" : "Est. Yield / mo"}
                </div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[#0B1736] tabular-nums">
                  {formatNumber(monthlyGenerationKwh, locale, 0)} kWh
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] p-3">
                <div className="text-[11px] font-semibold text-[#475569]">
                  {locale === "bn" ? "মাসিক সাশ্রয়" : "Est. Savings / mo"}
                </div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[#047857] tabular-nums">
                  {formatBdt(Math.round(offset.monthlySavingsBdt), locale)}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] p-3">
                <div className="text-[11px] font-semibold text-[#475569]">
                  {locale === "bn" ? "পে-ব্যাক" : "Payback Band"}
                </div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[#0B1736] tabular-nums">
                  {basePayback > 0
                    ? `${formatNumber(paybackRange[0], locale, 1)}–${formatNumber(paybackRange[1], locale, 1)} yr`
                    : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-[#164BE8]/25 bg-[#164BE8]/5 p-3">
                <div className="text-[11px] font-semibold text-[#164BE8]">
                  {locale === "bn" ? "মোট বিনিয়োগ" : "Total Price"}
                </div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[#0B1736] tabular-nums">
                  {formatBdt(Math.round(totals.totalBdt), locale)}
                </div>
              </div>
            </div>

            {/* BOM Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#CBD5E1] text-[#475569]">
                    <th className="py-2 pr-3 font-semibold">{locale === "bn" ? "বিবরণ" : "Description"}</th>
                    <th className="py-2 px-2 text-right font-semibold">{locale === "bn" ? "সংখ্যা" : "Qty"}</th>
                    <th className="py-2 px-2 text-right font-semibold">{locale === "bn" ? "দর" : "Unit Cost"}</th>
                    <th className="py-2 pl-2 text-right font-semibold">{locale === "bn" ? "মোট" : "Amount"}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id} className="border-b border-[#E2E8F0]">
                      <td className="py-2.5 pr-3 text-[#0B1736]">{it.name}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{it.quantity}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {formatBdt(it.unitPriceBdt, locale)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono font-semibold tabular-nums">
                        {formatBdt(it.quantity * it.unitPriceBdt, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="mt-4 ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between text-[#475569]">
                <span>Equipment &amp; Labor</span>
                <span className="font-mono tabular-nums">{formatBdt(totals.subtotalBdt, locale)}</span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>EPC Margin ({marginPct}%)</span>
                <span className="font-mono tabular-nums">{formatBdt(totals.marginBdt, locale)}</span>
              </div>
              {totals.discountBdt > 0 && (
                <div className="flex justify-between text-[#047857]">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">−{formatBdt(totals.discountBdt, locale)}</span>
                </div>
              )}
              {totals.vatBdt > 0 && (
                <div className="flex justify-between text-[#475569]">
                  <span>VAT ({vatPct}%)</span>
                  <span className="font-mono tabular-nums">{formatBdt(totals.vatBdt, locale)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-[#08162E] pt-2 text-base font-extrabold text-[#08162E]">
                <span>{locale === "bn" ? "সর্বমোট মূল্য" : "Grand Total"}</span>
                <span className="font-mono tabular-nums">{formatBdt(totals.totalBdt, locale)}</span>
              </div>
            </div>

            {/* 10-Year Cumulative Cashflow Chart */}
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#475569]">
                {locale === "bn"
                  ? "১০ বছরের ক্রমপুঞ্জিত ক্যাশফ্লো (৪% ট্যারিফ বৃদ্ধি, ০.৫% প্যানেল ক্ষয়)"
                  : "10-Year Cumulative Cashflow (4% tariff escalation, 0.5% panel degradation)"}
              </h3>
              <div className="h-52 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cashflow} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="year" tickFormatter={(v) => `Y${v}`} tick={{ fontSize: 11, fill: "#475569" }} />
                    <YAxis
                      tickFormatter={(v) => `৳${Math.round(Number(v) / 1000)}k`}
                      tick={{ fontSize: 11, fill: "#475569" }}
                      width={58}
                    />
                    <Tooltip
                      formatter={(val: number) => [formatBdt(Math.round(val), locale), "Cumulative"]}
                      labelFormatter={(y) => `Year ${y}`}
                    />
                    <ReferenceLine y={0} stroke="#0B1736" strokeWidth={1.2} />
                    <Area
                      type="monotone"
                      dataKey="cumulativeBdt"
                      stroke="#164BE8"
                      fill="#164BE8"
                      fillOpacity={0.14}
                      strokeWidth={2.5}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Print Footer & Disclaimer */}
            <div className="mt-6 flex items-start gap-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] px-3.5 py-2.5 text-[11px] text-[#475569]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
              <div>
                <p>{t.proposals.watermarkNote}</p>
                <p className="mt-0.5">
                  Net-metering eligibility follows up to 100% of sanctioned load ({sanctionedLoadKw} kW max). Scenario estimate only; not a guaranteed return.
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </PageShell>
  );
}
