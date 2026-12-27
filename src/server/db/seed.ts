import { BD_DISTRICTS } from "@/domain/districts/bd-64";
import { LTA_TARIFF as tariff } from "@/domain/tariffs/berc-lta";
import { getDb, districts, equipmentCatalog, tariffSchedules } from "./index";

// Illustrative BDT prices for the shared catalog.
const defaults = (
  [
    {
      sku: "PV550",
      name: "550 W mono panel",
      category: "panel",
      watts: 550,
      unitCostBdt: 11000,
      unitSellBdt: 13000,
    },
    {
      sku: "PV600",
      name: "600 W bifacial panel",
      category: "panel",
      watts: 600,
      unitCostBdt: 13500,
      unitSellBdt: 15500,
    },
    {
      sku: "INV3",
      name: "3 kW grid inverter",
      category: "inverter",
      watts: 3000,
      unitCostBdt: 35000,
      unitSellBdt: 41000,
    },
    {
      sku: "INV5",
      name: "5 kW hybrid inverter",
      category: "inverter",
      watts: 5000,
      unitCostBdt: 72000,
      unitSellBdt: 85000,
    },
    {
      sku: "T150",
      name: "12 V 150 Ah tubular",
      category: "battery",
      chemistry: "tubular_lead",
      dodPct: 50,
      unitCostBdt: 20000,
      unitSellBdt: 23500,
    },
    {
      sku: "T200",
      name: "12 V 200 Ah tubular",
      category: "battery",
      chemistry: "tubular_lead",
      dodPct: 50,
      unitCostBdt: 26000,
      unitSellBdt: 30000,
    },
    {
      sku: "L100",
      name: "12.8 V 100 Ah LiFePO4",
      category: "battery",
      chemistry: "lifepo4",
      dodPct: 80,
      unitCostBdt: 31000,
      unitSellBdt: 37000,
    },
    {
      sku: "L5120",
      name: "51.2 V 100 Ah LiFePO4",
      category: "battery",
      chemistry: "lifepo4",
      dodPct: 80,
      unitCostBdt: 115000,
      unitSellBdt: 135000,
    },
  ] as const
).map((row) => ({ ...row, id: "platform-" + row.sku }));
async function seed() {
  const db = getDb();
  await db.batch([
    db
      .insert(tariffSchedules)
      .values({
        id: tariff.version,
        version: tariff.version,
        effectiveFrom: new Date(tariff.effectiveFrom + "T00:00:00+06:00"),
        slabs: {
          lifelineLimit: tariff.lifelineLimit,
          lifelineRate: tariff.lifelineRate,
          steps: tariff.steps.map(([limit, rate]) => [
            Number.isFinite(limit) ? limit : null,
            rate,
          ]),
        },
        demandChargeBdtKw: tariff.demandPerKw,
        prepaidRebatePct: tariff.rebate * 100,
        lateSurchargePct: tariff.late * 100,
      })
      .onConflictDoNothing(),
    db.insert(districts).values(BD_DISTRICTS).onConflictDoNothing(),
    db.insert(equipmentCatalog).values(defaults).onConflictDoNothing(),
  ]);
}
seed().catch(() => {
  console.error("Seed failed. Check DATABASE_URL and migrations.");
  process.exitCode = 1;
});
