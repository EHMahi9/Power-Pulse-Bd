import { LTA_TARIFF } from "@/domain/tariffs/berc-lta";
// The unbounded final step serializes to null in JSON.
export function GET() {
  return Response.json({
    ...LTA_TARIFF,
    effectiveDate: LTA_TARIFF.effectiveFrom,
  });
}
