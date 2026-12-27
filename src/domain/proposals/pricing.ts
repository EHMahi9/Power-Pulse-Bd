import { z } from "zod";

const amount = z.number().finite().nonnegative();
const money = (n: number) => Math.round(n * 100 + 1e-8) / 100;
export interface ProposalInput {
  items: readonly { name?: string; quantity: number; unitPriceBdt: number }[];
  marginPct: number;
  discountBdt: number;
  vatPct: number;
}

// Apply the contractor's percentage to cost, then discount before VAT.
export function computeProposalTotals(input: ProposalInput) {
  const subtotalBdt = money(
    input.items.reduce(
      (sum, i) => sum + amount.parse(i.quantity) * amount.parse(i.unitPriceBdt),
      0,
    ),
  );
  const marginBdt = money((subtotalBdt * amount.parse(input.marginPct)) / 100);
  const discountBdt = Math.min(
    amount.parse(input.discountBdt),
    money(subtotalBdt + marginBdt),
  );
  const netBdt = money(subtotalBdt + marginBdt - discountBdt);
  const vatBdt = money((netBdt * amount.parse(input.vatPct)) / 100);
  return {
    subtotalBdt,
    marginBdt,
    discountBdt,
    netBdt,
    vatBdt,
    totalBdt: money(netBdt + vatBdt),
  };
}

export function buildPaybackCashflow(
  annualSavingsBdt: number,
  netCapexBdt: number,
  tariffEscalationPct: number,
  degradationPct: number,
  years = 10,
) {
  let cumulativeBdt = -amount.parse(netCapexBdt);
  const growth =
    (1 + amount.parse(tariffEscalationPct) / 100) *
    (1 - amount.max(100).parse(degradationPct) / 100);
  const base = amount.parse(annualSavingsBdt);
  return Array.from({ length: amount.int().parse(years) }, (_, i) => {
    const savingsBdt = money(base * growth ** i);
    cumulativeBdt = money(cumulativeBdt + savingsBdt);
    return { year: i + 1, savingsBdt, cumulativeBdt };
  });
}

export interface WhatsappSummaryInput {
  orgName: string;
  customerName: string;
  systemKw: number;
  monthlySavingsBdt: number;
  paybackRange: readonly [number, number];
  totalBdt: number;
  shareUrl: string;
  locale: "en" | "bn";
}

export function buildWhatsappSummary(p: WhatsappSummaryInput) {
  const bn = p.locale === "bn";
  const format = new Intl.NumberFormat(bn ? "bn-BD" : "en-BD", {
    maximumFractionDigits: 2,
  }).format;
  const range = p.paybackRange.map(format).join("–");
  return [
    `*${p.orgName}* | ${bn ? "সৌরবিদ্যুৎ প্রস্তাব" : "Solar proposal"}`,
    `${bn ? "প্রিয়" : "Dear"} ${p.customerName},`,
    `${format(p.systemKw)} ${bn ? "কিলোওয়াট" : "kW"} · ${bn ? "মোট" : "Total"} ৳${format(p.totalBdt)}`,
    `${bn ? "আনুমানিক মাসিক সাশ্রয়" : "Estimated monthly savings"} ৳${format(p.monthlySavingsBdt)}`,
    bn
      ? `বিনিয়োগ ফেরত পেতে সময় লাগবে ${range} বছর`
      : `Estimated payback ${range} years`,
    p.shareUrl,
  ].join("\n");
}
