import { eq, isNull, or, and } from "drizzle-orm";
import { z } from "zod";
import {
  equipmentCatalog as catalog,
  getDb,
  isDatabaseConfigured,
} from "@/server/db";
import {
  getCurrentSession,
  requireSession,
  failure,
} from "@/server/auth/session";
const money = z.number().int().nonnegative().max(2147483647);
const schema = z.object({
  sku: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(160),
  category: z.enum(["panel", "inverter", "battery", "mounting", "service"]),
  watts: z.number().positive().optional(),
  chemistry: z.enum(["lead_acid", "tubular_lead", "lifepo4"]).optional(),
  dodPct: z.number().min(0).max(100).optional(),
  unitCostBdt: money,
  unitSellBdt: money,
  warrantyYears: z.number().int().min(0).max(100).optional(),
});
export async function GET() {
  if (!isDatabaseConfigured()) return failure(503, "Database unavailable");
  const session = await getCurrentSession();
  const items = await getDb()
    .select()
    .from(catalog)
    .where(
      and(
        eq(catalog.isActive, true),
        or(
          isNull(catalog.orgId),
          session ? eq(catalog.orgId, session.org.id) : undefined,
        ),
      ),
    );
  return Response.json({
    items: session ? items : items.map(({ unitCostBdt, ...item }) => item),
  });
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  if (!["owner", "sales", "engineer"].includes(session.role))
    return failure(403, "Read only");
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid SKU");
  const [item] = await getDb()
    .insert(catalog)
    .values({ ...input.data, id: crypto.randomUUID(), orgId: session.org.id })
    .returning();
  return Response.json({ item }, { status: 201 });
}
