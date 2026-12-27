import { describe, expect, it, vi } from "vitest";
import {
  BD_DISTRICTS,
  getDistrictByCode,
  getDistrictsByDivision,
  calculateLtaBill,
  calculateSolarBillOffset,
  calculateBackupAndSolar,
  OutageReportInputSchema,
  summarizeOutages,
  toPublicOutageDTO,
  computeProposalTotals,
  buildPaybackCashflow,
  buildWhatsappSummary,
} from "../src/domain";

describe("LT-A", () => {
  const base = { sanctionedLoadKw: 2, billingMode: "postpaid" } as const;
  it.each([
    [0, 0, 5.26, 50],
    [50, 231.5, 5.26, 0],
    [51, 268.26, 8.5, 24],
    [75, 394.5, 8.5, 0],
    [76, 403, 9.1, 124],
    [200, 1457, 9.1, 0],
    [201, 1466.1, 9.62, 99],
    [300, 2367, 9.62, 0],
    [301, 2376.62, 15.01, 99],
    [400, 3329, 15.01, 0],
    [401, 3344.01, 17.35, 199],
    [600, 6331, 17.35, 0],
    [601, 6348.35, null, null],
    [1000, 13271, null, null],
  ] as const)("prices %i kWh", (monthlyKwh, energy, next, left) => {
    const bill = calculateLtaBill({ ...base, monthlyKwh });
    expect(bill.energyChargeBdt).toBe(energy);
    expect(bill.demandChargeBdt).toBe(84);
    expect(bill.totalBdt).toBeCloseTo(energy + 84);
    expect(bill.effectiveRatePerKwh).toBeCloseTo(
      monthlyKwh ? bill.totalBdt / monthlyKwh : 0,
    );
    expect(bill.isLifeline).toBe(monthlyKwh <= 50);
    expect(bill.slabBreakdown.reduce((n, s) => n + s.kwh, 0)).toBe(monthlyKwh);
    if (next === null) expect(bill.cliffWarning).toBeNull();
    else
      expect(bill.cliffWarning).toMatchObject({
        nextSlabRate: next,
        kwhRemaining: left,
        messageEn: expect.stringMatching(/\w/),
        messageBn: expect.stringMatching(/[অ-হ]/),
      });
  });
  it("reprices the first 50 even for fractional excess", () => {
    expect(
      calculateLtaBill({ ...base, monthlyKwh: 50.5 }).slabBreakdown,
    ).toEqual([{ kwh: 50.5, rate: 5.26, chargeBdt: 265.63 }]);
  });
  it("separates prepaid energy rebates and late subtotal charges", () => {
    const input = { ...base, monthlyKwh: 200, isLate: true };
    expect(calculateLtaBill(input)).toMatchObject({
      lateSurchargeBdt: 77.05,
      rebateBdt: 0,
      totalBdt: 1618.05,
    });
    expect(
      calculateLtaBill({ ...input, billingMode: "prepaid" }),
    ).toMatchObject({
      rebateBdt: 7.29,
      lateSurchargeBdt: 0,
      totalBdt: 1533.71,
    });
    expect(() => calculateLtaBill({ ...base, monthlyKwh: -1 })).toThrow();
  });
  it("offsets across lifeline while retaining demand", () => {
    expect(
      calculateSolarBillOffset(51, 1, 2, "postpaid").monthlySavingsBdt,
    ).toBe(36.76);
    expect(calculateSolarBillOffset(51, 99, 2, "postpaid").after.totalBdt).toBe(
      84,
    );
  });
});

describe("IPS and PV", () => {
  const preset = {
    batteryVoltage: 12,
    batteryAh: 120,
    batteryHealthPercent: 86,
    depthOfDischargePercent: 70,
    inverterEfficiencyPercent: 88,
    fanCount: 2,
    lightCount: 4,
    routerCount: 1,
    laptopCount: 1,
    phoneCount: 2,
    panelWatts: 200,
    sunlightHours: 5,
  };
  it.each([
    [1, 303, 2.52, "2h 31m"],
    [0, 238, 3.21, "3h 12m"],
  ] as const)("sol_1 with %i laptop", (laptopCount, watts, hours, label) => {
    const result = calculateBackupAndSolar({ ...preset, laptopCount });
    expect(result.totalLoadWatts).toBe(watts);
    expect(result.nominalWattHours).toBe(1440);
    expect(result.usableWattHours).toBeCloseTo(762.9, 1);
    expect(result.estimatedBackupHours).toBeCloseTo(hours, 2);
    expect(result.estimatedBackupLabel).toBe(label);
    expect(result.dailySolarYieldKwh).toBe(0.75);
    expect(result.status).toBe(laptopCount ? "caution" : "ready");
    expect(result.loadShedSuggestions).toEqual(
      laptopCount
        ? [{ name: "Laptop", count: 1, wattsEach: 65, watts: 65 }]
        : [],
    );
  });
  it("saves 53 W per BLDC replacement", () => {
    expect(
      calculateBackupAndSolar({ ...preset, fanCount: 0, bldcFanCount: 2 })
        .totalLoadWatts,
    ).toBe(197);
  });
  const battery = {
    batteryVoltage: 12,
    batteryAh: 100,
    inverterEfficiencyPercent: 100,
  };
  it.each([
    ["lead_acid", 600, 0.8],
    ["tubular_lead", 840, 0.82],
    ["lifepo4", 1020, 0.94],
  ] as const)("applies %s defaults", (chemistry, wh, eff) => {
    const result = calculateBackupAndSolar({
      ...battery,
      chemistry,
      panelWatts: 100,
      sunlightHours: 4,
    });
    expect(result.usableWattHours).toBeCloseTo(wh);
    expect(result.rechargeCoveragePercent).toBeCloseTo(
      ((300 * eff) / wh) * 100,
    );
  });
  it("handles no load and no sanctioned connection", () => {
    expect(calculateBackupAndSolar(battery)).toMatchObject({
      status: "no_load",
      estimatedBackupHours: 0,
      estimatedBackupLabel: "0h 0m",
      netMetering: { eligible: false, singlePhaseEligible: false },
    });
  });
  it("counts high-power and custom loads", () => {
    expect(
      calculateBackupAndSolar({
        ...battery,
        fridgeCount: 1,
        pumpCount: 1,
        acCount: 1,
        customLoadWatts: 20,
      }),
    ).toMatchObject({ totalLoadWatts: 1400, status: "critical" });
  });
  it("allows single phase and caps at full sanctioned load", () => {
    const n = calculateBackupAndSolar({
      ...battery,
      monthlyKwh: 800,
      sanctionedLoadKw: 2,
      sunlightHours: 4,
    }).netMetering;
    expect(n).toMatchObject({
      eligible: true,
      singlePhaseEligible: true,
      capPct: 100,
      maxAllowedKw: 2,
      recommendedKw: 2,
      monthlyGenerationKwh: 180,
    });
    expect(n.annualSavingsBdt).toBeCloseTo(180 * 17.35 * 12);
    expect(n.simplePaybackYearsRange[1]).toBeGreaterThan(
      n.simplePaybackYearsRange[0],
    );
  });
});

it("indexes all districts by code and division", () => {
  expect(BD_DISTRICTS).toHaveLength(64);
  expect(new Set(BD_DISTRICTS.map((d) => d.code)).size).toBe(64);
  expect(
    Object.values(getDistrictsByDivision())
      .map((ds) => ds.length)
      .sort((a, b) => a - b),
  ).toEqual([4, 4, 6, 8, 8, 10, 11, 13]);
  for (const d of BD_DISTRICTS) {
    expect(getDistrictByCode(d.code)).toBe(d);
    expect(d.nameBn).toMatch(/[অ-হ]/);
    expect(d.pshDry).toBeGreaterThan(d.pshWinter);
    expect(d.pshWinter).toBeGreaterThan(d.pshMonsoon);
  }
});

describe("outages", () => {
  const now = new Date("2026-01-02T00:00Z");
  const report = {
    district: "dhaka",
    area: "Dhanmondi",
    startedAt: now,
    durationHours: 1,
    outageType: "loadshedding",
    severity: "high",
    email: "private",
    fullName: "secret",
    userId: "123",
    reporter: { email: "private" },
  } as const;
  it("accepts exactly five minutes of clock skew", () => {
    vi.useFakeTimers().setSystemTime(now);
    try {
      for (const offset of [300000, 300001]) {
        expect(
          OutageReportInputSchema.safeParse({
            ...report,
            startedAt: new Date(+now + offset),
          }).success,
        ).toBe(offset === 300000);
      }
    } finally {
      vi.useRealTimers();
    }
  });
  it.each([
    { district: "unknown" },
    { area: " " },
    { durationHours: -1 },
    { durationHours: 49 },
    { note: "x".repeat(401) },
    { severity: "other" },
    { outageType: "unknown" },
  ])("rejects %o", (patch) => {
    expect(
      OutageReportInputSchema.safeParse({ ...report, ...patch }).success,
    ).toBe(false);
  });
  it("allowlists public fields and ranks only live reports", () => {
    const dto = toPublicOutageDTO(report);
    for (const key of ["email", "fullName", "userId", "reporter"])
      expect(dto).not.toHaveProperty(key);
    const cutoff = +now - 43200000;
    const result = summarizeOutages(
      [
        report,
        { ...report, startedAt: new Date(cutoff) },
        { ...report, district: "sylhet" },
        { ...report, district: "bogura", status: "resolved" },
        { ...report, district: "bogura", status: "dismissed" },
        { ...report, outageType: "power_on" },
        { ...report, district: "bogura", startedAt: new Date(cutoff - 1) },
      ],
      now,
    );
    expect(result).toMatchObject({
      activeCount: 3,
      activeDistricts: 2,
      topDistricts: [
        { district: "dhaka", count: 2 },
        { district: "sylhet", count: 1 },
      ],
    });
    expect(result.recentPublic).toHaveLength(3);
    expect(result.recentPublic[0]).toEqual(dto);
    expect(dto.displayName).toBe("Local resident");
  });
});

describe("EPC pricing", () => {
  it("discounts after margin and before VAT", () => {
    expect(
      computeProposalTotals({
        items: [{ quantity: 2, unitPriceBdt: 500 }],
        marginPct: 20,
        discountBdt: 100,
        vatPct: 5,
      }),
    ).toMatchObject({
      marginBdt: 200,
      netBdt: 1100,
      vatBdt: 55,
      totalBdt: 1155,
    });
  });
  it("compounds escalation and degradation from year two", () => {
    const rows = buildPaybackCashflow(100, 200, 10, 1);
    expect(rows).toHaveLength(10);
    expect(rows[0]?.cumulativeBdt).toBe(-100);
    expect(rows[1]).toEqual({ year: 2, savingsBdt: 108.9, cumulativeBdt: 8.9 });
  });
  it.each([
    ["en", "Estimated monthly savings", "3–5"],
    ["bn", "মাসিক সাশ্রয়", "৩–৫"],
  ] as const)("brands %s summaries", (locale, label, range) => {
    const summary = buildWhatsappSummary({
      orgName: "Sun Co",
      customerName: "Rina",
      systemKw: 3,
      monthlySavingsBdt: 500,
      paybackRange: [3, 5],
      totalBdt: 24000,
      shareUrl: "https://example.com/p",
      locale,
    });
    for (const part of [
      "Sun Co",
      "Rina",
      label,
      range,
      "https://example.com/p",
    ])
      expect(summary).toContain(part);
  });
});
