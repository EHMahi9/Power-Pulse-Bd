import { z } from "zod";
import { calculateSolarBillOffset } from "../tariffs/berc-lta";

export const CHEMISTRIES = {
  lead_acid: { dod: 50, chargeEfficiency: 0.8 },
  tubular_lead: { dod: 70, chargeEfficiency: 0.82 },
  lifepo4: { dod: 85, chargeEfficiency: 0.94 },
} as const;

const positiveOrZero = z.number().finite().nonnegative();
const count = positiveOrZero.int().default(0);
const percent = positiveOrZero.max(100);
export const BackupAndSolarInputSchema = z.object({
  batteryVoltage: positiveOrZero,
  batteryAh: positiveOrZero,
  batteryHealthPercent: percent.default(100),
  inverterEfficiencyPercent: percent.default(88),
  depthOfDischargePercent: percent.optional(),
  chemistry: z
    .enum(["lead_acid", "tubular_lead", "lifepo4"])
    .default("lead_acid"),
  fanCount: count,
  bldcFanCount: count,
  lightCount: count,
  routerCount: count,
  laptopCount: count,
  phoneCount: count,
  fridgeCount: count,
  pumpCount: count,
  acCount: count,
  customLoadWatts: positiveOrZero.default(0),
  panelWatts: positiveOrZero.default(0),
  sunlightHours: positiveOrZero.max(24).default(4.4),
  targetHours: positiveOrZero.default(3),
  monthlyKwh: positiveOrZero.default(0),
  sanctionedLoadKw: positiveOrZero.default(0),
  billingMode: z.enum(["prepaid", "postpaid"]).default("postpaid"),
});
export type BackupAndSolarInput = z.input<typeof BackupAndSolarInputSchema>;
type LoadItem = {
  name: string;
  count: number;
  wattsEach: number;
  watts: number;
};

export function calculateBackupAndSolar(input: BackupAndSolarInput) {
  const p = BackupAndSolarInputSchema.parse(input);
  const chemistry = CHEMISTRIES[p.chemistry];
  const loadItems: LoadItem[] = [];
  function add(name: string, count: number, wattsEach: number) {
    if (count)
      loadItems.push({ name, count, wattsEach, watts: count * wattsEach });
  }
  add("AC Fan", p.fanCount, 75 * 1.08);
  add("BLDC Fan", p.bldcFanCount, 28);
  add("LED Light", p.lightCount, 12);
  add("Router", p.routerCount, 12);
  add("Laptop", p.laptopCount, 65);
  add("Phone Charger", p.phoneCount, 8);
  add("Fridge (Inverter)", p.fridgeCount, 110);
  add("Water Pump (0.5HP)", p.pumpCount, 370);
  add("Inverter AC (1 Ton)", p.acCount, 900);
  add("Custom Load", Number(p.customLoadWatts > 0), p.customLoadWatts);

  const totalLoadWatts = loadItems.reduce((sum, item) => sum + item.watts, 0);
  const nominalWattHours = p.batteryVoltage * p.batteryAh;
  const dischargeWh =
    (((nominalWattHours * p.batteryHealthPercent) / 100) *
      (p.depthOfDischargePercent ?? chemistry.dod)) /
    100;
  const usableWattHours = (dischargeWh * p.inverterEfficiencyPercent) / 100;
  const estimatedBackupHours = totalLoadWatts
    ? usableWattHours / totalLoadWatts
    : 0;
  const minutes = Math.round(estimatedBackupHours * 60);
  const estimatedBackupLabel = `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  const status = !totalLoadWatts
    ? ("no_load" as const)
    : estimatedBackupHours >= p.targetHours
      ? ("ready" as const)
      : estimatedBackupHours >= p.targetHours / 2
        ? ("caution" as const)
        : ("critical" as const);

  // Prefer the smallest single device that closes the gap, otherwise shed large loads first.
  const loadShedSuggestions: LoadItem[] = [];
  let gap = p.targetHours
    ? totalLoadWatts - usableWattHours / p.targetHours
    : 0;
  const remaining = [...loadItems].sort((a, b) => a.wattsEach - b.wattsEach);
  while (gap > 1e-9) {
    const item = remaining.find((i) => i.wattsEach >= gap) ?? remaining.pop();
    if (!item) break;
    const count = Math.min(item.count, Math.ceil(gap / item.wattsEach));
    const watts = count * item.wattsEach;
    loadShedSuggestions.push({ ...item, count, watts });
    gap -= watts;
  }

  // Planning assumptions: 75% PV performance ratio, 30-day billing month,
  // ৳65k/kW installed ±15%, 0.6 kg avoided CO2 per offset kWh.
  const monthlyYieldPerKw = p.sunlightHours * 0.75 * 30;
  const dailySolarYieldKwh = ((p.panelWatts / 1000) * monthlyYieldPerKw) / 30;
  const rechargeCoveragePercent = dischargeWh
    ? Math.min(
        100,
        ((dailySolarYieldKwh * 1000 * chemistry.chargeEfficiency) /
          dischargeWh) *
          100,
      )
    : 0;
  const maxAllowedKw = p.sanctionedLoadKw;
  const recommendedKw = monthlyYieldPerKw
    ? Math.min(maxAllowedKw, p.monthlyKwh / monthlyYieldPerKw)
    : 0;
  const monthlyGenerationKwh = recommendedKw * monthlyYieldPerKw;
  const annualSavingsBdt =
    calculateSolarBillOffset(
      p.monthlyKwh,
      monthlyGenerationKwh,
      maxAllowedKw,
      p.billingMode,
    ).monthlySavingsBdt * 12;
  const estimatedCapexBdt = Math.round(recommendedKw * 65000);
  const years = annualSavingsBdt ? estimatedCapexBdt / annualSavingsBdt : 0;
  const simplePaybackYearsRange: [number, number] = [
    years * 0.85,
    years * 1.15,
  ];
  const eligible = maxAllowedKw > 0;
  return {
    totalLoadWatts,
    nominalWattHours,
    usableWattHours,
    estimatedBackupHours,
    estimatedBackupLabel,
    dailySolarYieldKwh,
    rechargeCoveragePercent,
    status,
    loadItems,
    loadShedSuggestions,
    netMetering: {
      eligible,
      singlePhaseEligible: eligible,
      maxAllowedKw,
      recommendedKw,
      capPct: 100 as const,
      monthlyGenerationKwh,
      annualSavingsBdt,
      estimatedCapexBdt,
      simplePaybackYearsRange,
      co2SavedKgPerYear: monthlyGenerationKwh * 12 * 0.6,
    },
  };
}
