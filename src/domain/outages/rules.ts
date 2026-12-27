import { z } from "zod";
import { getDistrictByCode } from "../districts/bd-64";

export const OutageReportInputSchema = z.object({
  district: z
    .string()
    .trim()
    .toLowerCase()
    .refine((code) => !!getDistrictByCode(code), "Unknown district"),
  area: z.string().trim().min(1),
  outageType: z.enum(["loadshedding", "maintenance", "power_on"]),
  startedAt: z
    .union([z.string(), z.date()])
    .pipe(z.coerce.date())
    .refine(
      (date) => date.getTime() <= Date.now() + 300_000,
      "Start time too far ahead",
    ),
  durationHours: z.number().min(0).max(48),
  severity: z.enum(["low", "medium", "high", "critical"]),
  note: z.string().max(400).optional(),
});
export type OutageReportInput = z.infer<typeof OutageReportInputSchema>;
export type OutageReport = OutageReportInput & { id?: string; status?: string };
export type PublicOutageDTO = OutageReportInput & {
  id?: string;
  displayName: string;
};

export function toPublicOutageDTO(report: OutageReport): PublicOutageDTO {
  const {
    id,
    district,
    area,
    outageType,
    startedAt,
    durationHours,
    severity,
    note,
  } = report;
  return {
    id,
    district,
    area,
    outageType,
    startedAt,
    durationHours,
    severity,
    note,
    displayName: "Local resident",
  };
}

export function summarizeOutages(
  reports: readonly OutageReport[],
  now = new Date(),
) {
  const counts = new Map<string, number>();
  const active = reports
    .filter((r) => {
      const age = now.getTime() - r.startedAt.getTime();
      return (
        r.status !== "dismissed" &&
        r.status !== "resolved" &&
        r.outageType !== "power_on" &&
        age >= 0 &&
        age <= 12 * 3600_000
      );
    })
    .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  for (const { district } of active)
    counts.set(district, (counts.get(district) ?? 0) + 1);
  const topDistricts = Array.from(counts, ([district, count]) => ({
    district,
    count,
  })).sort((a, b) => b.count - a.count || a.district.localeCompare(b.district));
  return {
    activeDistricts: counts.size,
    activeCount: active.length,
    topDistricts,
    recentPublic: active.slice(0, 10).map(toPublicOutageDTO),
  };
}
