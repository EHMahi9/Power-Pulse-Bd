"use client";

import React, { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { useApp } from "@/components/providers/AppProviders";
import { formatBdt } from "@/lib/format";

interface SkuItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  watts?: number | null;
  chemistry?: string | null;
  dodPct?: number | null;
  unitSellBdt: number;
  warrantyYears: number;
}

const REFERENCE_SKUS: SkuItem[] = [
  { id: "ref_1", sku: "PV-550-BF", name: "550W Tier-1 Bifacial Mono PERC Panel", category: "panel", watts: 550, unitSellBdt: 17500, warrantyYears: 25 },
  { id: "ref_2", sku: "PV-610-N", name: "610W N-Type TOPCon Solar Module", category: "panel", watts: 610, unitSellBdt: 21500, warrantyYears: 30 },
  { id: "ref_3", sku: "INV-5K-OG", name: "5 kW Single-Phase On-Grid Net-Metering Inverter", category: "inverter", watts: 5000, unitSellBdt: 78000, warrantyYears: 5 },
  { id: "ref_4", sku: "INV-5K-HYB", name: "5 kW Hybrid Solar/IPS Inverter (MPPT)", category: "inverter", watts: 5000, unitSellBdt: 112000, warrantyYears: 5 },
  { id: "ref_5", sku: "BAT-12-120T", name: "12V 120Ah Deep-Cycle Tubular Lead-Acid Battery", category: "battery", chemistry: "tubular_lead", dodPct: 70, unitSellBdt: 24500, warrantyYears: 2 },
  { id: "ref_6", sku: "BAT-48-100L", name: "51.2V 100Ah (5.12 kWh) LiFePO4 Rack Battery", category: "battery", chemistry: "lifepo4", dodPct: 85, unitSellBdt: 118000, warrantyYears: 10 }
];

export default function CatalogPage() {
  const { locale } = useApp();
  const [skus, setSkus] = useState<SkuItem[]>(REFERENCE_SKUS);
  const [source, setSource] = useState<string>("reference");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/v1/catalog");
        if (!res.ok) return;
        const data = (await res.json()) as { items?: SkuItem[]; source?: string };
        if (data.items && data.items.length > 0) {
          setSkus(data.items);
          setSource(data.source ?? "postgres");
        }
      } catch {
        // Keep clean reference SKUs.
      }
    })();
  }, []);

  return (
    <PageShell>
      <section className="border-b border-[var(--border)] bg-[#08162E] text-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FFD43B]">
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>Equipment Pricebook · {source}</span>
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold">
            Bangladesh Solar &amp; Battery SKU Catalog
          </h1>
          <p className="mt-1 text-sm text-[#CBD5E1]">
            Indicative local market pricing in BDT for rooftop panels, inverters, tubular, and LiFePO4 storage.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skus.map((item) => (
            <article key={item.id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--primary)]">
                    {item.sku}
                  </span>
                  <span className="text-xs capitalize text-[var(--ink-muted)]">{item.category}</span>
                </div>
                <h2 className="mt-3 font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
                  {item.name}
                </h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-[var(--ink-muted)]">
                  {item.watts ? <span>{item.watts} W</span> : null}
                  {item.chemistry ? <span>{item.chemistry.replace("_", " ")}</span> : null}
                  {item.dodPct ? <span>{item.dodPct}% DoD</span> : null}
                  <span>{item.warrantyYears} yr warranty</span>
                </div>
              </div>
              <div className="mt-4 border-t border-[var(--border)] pt-3 font-mono text-lg font-extrabold text-[var(--ink)] tabular-nums">
                {formatBdt(item.unitSellBdt, locale)}
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
