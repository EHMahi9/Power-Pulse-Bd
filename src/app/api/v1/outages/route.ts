import { NextRequest, NextResponse } from "next/server";
import { desc, gt, and, ne } from "drizzle-orm";
import {
  OutageReportInputSchema,
  summarizeOutages,
  toPublicOutageDTO,
  type OutageReport
} from "@/domain/outages/rules";
import { getDb, isDatabaseConfigured, outageReports } from "@/server/db";
import { checkRateLimit } from "@/server/security/rate-limit";

const DEMO_SEED_REPORTS: OutageReport[] = [
  {
    id: "seed_1",
    district: "sylhet",
    area: "Zindabazar Feeder",
    outageType: "loadshedding",
    startedAt: new Date(Date.now() - 95 * 60_000),
    durationHours: 2,
    severity: "high",
    note: "Evening peak feeder interruption (sample record).",
    status: "verified"
  },
  {
    id: "seed_2",
    district: "gazipur",
    area: "Tongi Industrial Zone",
    outageType: "loadshedding",
    startedAt: new Date(Date.now() - 180 * 60_000),
    durationHours: 3,
    severity: "critical",
    note: "Backup generators active across local shops (sample record).",
    status: "verified"
  },
  {
    id: "seed_3",
    district: "noakhali",
    area: "Maijdee Court",
    outageType: "maintenance",
    startedAt: new Date(Date.now() - 260 * 60_000),
    durationHours: 1.5,
    severity: "medium",
    note: "Scheduled distribution line maintenance (sample record).",
    status: "verified"
  }
];

const memoryReports: OutageReport[] = [...DEMO_SEED_REPORTS];

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip") ?? "local";
}

export async function GET() {
  try {
    if (isDatabaseConfigured()) {
      const db = getDb();
      const now = new Date();
      const rows = await db
        .select()
        .from(outageReports)
        .where(
          and(
            gt(outageReports.expiresAt, now),
            ne(outageReports.status, "dismissed"),
            ne(outageReports.status, "resolved")
          )
        )
        .orderBy(desc(outageReports.startedAt))
        .limit(50);

      const mapped: OutageReport[] = rows.map((r) => ({
        id: r.id,
        district: r.districtCode,
        area: r.area,
        outageType: r.outageType,
        startedAt: r.startedAt,
        durationHours: r.durationHours,
        severity: r.severity,
        note: r.note || undefined,
        status: r.status
      }));
      return NextResponse.json({
        source: "postgres",
        ...summarizeOutages(mapped, now)
      });
    }

    return NextResponse.json({
      source: "demo",
      ...summarizeOutages(memoryReports, new Date())
    });
  } catch (err) {
    console.error("GET /api/v1/outages error:", err);
    return NextResponse.json(
      { error: "Unable to load outage reports right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = await checkRateLimit({
    key: `outage-post:${ip}`,
    limit: 12,
    windowMs: 10 * 60_000
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) }
      }
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = OutageReportInputSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const id = `out_${crypto.randomUUID().slice(0, 12)}`;
  const expiresAt = new Date(data.startedAt.getTime() + 12 * 3600_000);

  try {
    if (isDatabaseConfigured()) {
      const db = getDb();
      await db.insert(outageReports).values({
        id,
        districtCode: data.district,
        area: data.area,
        outageType: data.outageType,
        startedAt: data.startedAt,
        durationHours: data.durationHours,
        severity: data.severity,
        note: data.note ?? "",
        status: "pending",
        anonymizedReporter: "Local resident",
        expiresAt
      });
    } else {
      memoryReports.unshift({
        id,
        ...data,
        status: "pending"
      });
      if (memoryReports.length > 60) {
        memoryReports.length = 60;
      }
    }

    return NextResponse.json(
      {
        id,
        report: toPublicOutageDTO({ id, ...data, status: "pending" })
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/v1/outages error:", err);
    return NextResponse.json(
      { error: "Failed to save outage report." },
      { status: 500 }
    );
  }
}
