import { z } from "zod";

// Scenario effective date for the supplied late-2026 schedule.
export const LTA_TARIFF = {
  version: "LT-A-2026-late",
  effectiveFrom: "2026-10-01",
  lifelineLimit: 50,
  lifelineRate: 4.63,
  steps: [
    [75, 5.26],
    [200, 8.5],
    [300, 9.1],
    [400, 9.62],
    [600, 15.01],
    [Infinity, 17.35],
  ],
  demandPerKw: 42,
  rebate: 0.005,
  late: 0.05,
} as const;

const amount = z.number().finite().nonnegative();
export const BillCalculationInputSchema = z.object({
  monthlyKwh: amount,
  sanctionedLoadKw: amount,
  billingMode: z.enum(["prepaid", "postpaid"]),
  isLate: z.boolean().optional(),
});
export type BillCalculationInput = z.infer<typeof BillCalculationInputSchema>;
const money = (n: number) => Math.round(n * 100 + 1e-8) / 100;

export function calculateLtaBill(input: BillCalculationInput) {
  const { monthlyKwh, sanctionedLoadKw, billingMode, isLate } =
    BillCalculationInputSchema.parse(input);
  const t = LTA_TARIFF;
  // Lifeline prices the entire bill's energy at one rate. Above 50 even
  // the first 50 units are repriced at step 1, with higher steps marginal.
  const isLifeline = monthlyKwh <= t.lifelineLimit;
  const bands: readonly (readonly [number, number])[] = isLifeline
    ? [[t.lifelineLimit, t.lifelineRate], ...t.steps]
    : t.steps;
  const slabBreakdown: { kwh: number; rate: number; chargeBdt: number }[] = [];
  let lower = 0;
  let cliffWarning = null;
  for (const [index, [upper, rate]] of bands.entries()) {
    const kwh = Math.min(upper, monthlyKwh) - lower;
    if (kwh > 0)
      slabBreakdown.push({ kwh, rate, chargeBdt: money(kwh * rate) });
    if (monthlyKwh <= upper) {
      const next = bands[index + 1];
      if (next)
        cliffWarning = {
          nextSlabRate: next[1],
          kwhRemaining: upper - monthlyKwh,
          messageEn: isLifeline
            ? "Above 50 kWh the entire lifeline discount ends."
            : `Above ${upper} kWh additional units cost ৳${next[1]} each.`,
          messageBn: isLifeline
            ? "৫০ ইউনিট পেরোলেই পুরো লাইফলাইন ছাড় শেষ হবে।"
            : `${upper} ইউনিটের পর প্রতি অতিরিক্ত ইউনিট ৳${next[1]}।`,
        };
      break;
    }
    lower = upper;
  }
  const energyChargeBdt = money(
    slabBreakdown.reduce((sum, s) => sum + s.chargeBdt, 0),
  );
  const demandChargeBdt = money(sanctionedLoadKw * t.demandPerKw);
  const rebateBdt =
    billingMode === "prepaid" ? money(energyChargeBdt * t.rebate) : 0;
  const subtotal = money(energyChargeBdt + demandChargeBdt - rebateBdt);
  const lateSurchargeBdt =
    billingMode === "postpaid" && isLate ? money(subtotal * t.late) : 0;
  const totalBdt = money(subtotal + lateSurchargeBdt);
  return {
    slabBreakdown,
    energyChargeBdt,
    demandChargeBdt,
    rebateBdt,
    lateSurchargeBdt,
    totalBdt,
    effectiveRatePerKwh: monthlyKwh ? totalBdt / monthlyKwh : 0,
    isLifeline,
    cliffWarning,
    tariffVersion: t.version,
  };
}

export function calculateSolarBillOffset(
  monthlyKwh: number,
  solarMonthlyKwh: number,
  sanctionedLoadKw: number,
  billingMode: BillCalculationInput["billingMode"],
) {
  const before = calculateLtaBill({
    monthlyKwh,
    sanctionedLoadKw,
    billingMode,
  });
  const after = calculateLtaBill({
    monthlyKwh: Math.max(0, monthlyKwh - amount.parse(solarMonthlyKwh)),
    sanctionedLoadKw,
    billingMode,
  });
  return {
    before,
    after,
    monthlySavingsBdt: money(before.totalBdt - after.totalBdt),
  };
}
