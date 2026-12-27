import { LTA_TARIFF } from "@/domain/tariffs/berc-lta";
export function GET() {
  return Response.json({
    status: "ok",
    version: "2.0.0",
    tariffVersion: LTA_TARIFF.version,
  });
}
