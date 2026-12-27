import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { customers, getDb, proposals, proposalItems } from "@/server/db";
import { requireSession, failure } from "@/server/auth/session";
import { generateShareSlug } from "@/server/auth/crypto";
import { computeProposalTotals } from "@/domain/proposals/pricing";
import { LTA_TARIFF } from "@/domain/tariffs/berc-lta";
const money = z.number().int().nonnegative().max(2147483647);
const item = z.object({
  name: z.string().trim().min(1).max(200),
  quantity: z.number().int().positive().max(1000000),
  unitPriceBdt: money,
  unitCostBdt: money.optional(),
});
const schema = z.object({
  customerId: z.string().min(1).optional(),
  locale: z.enum(["en", "bn"]).default("en"),
  items: z.array(item).min(1).max(200),
  marginPct: z.number().min(0).max(1000).default(0),
  discountBdt: money.default(0),
  vatPct: z.number().min(0).max(100).default(0),
});
export async function GET() {
  const session = await requireSession();
  if (session instanceof Response) return session;
  return Response.json({
    proposals: await getDb()
      .select()
      .from(proposals)
      .where(eq(proposals.orgId, session.org.id)),
  });
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  if (session.role === "viewer") return failure(403, "Read only");
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid proposal");
  const db = getDb(),
    orgId = session.org.id;
  const { customerId, locale, items, marginPct } = input.data;
  if (customerId) {
    const [customer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(and(eq(customers.id, customerId), eq(customers.orgId, orgId)));
    if (!customer) return failure(404, "Customer not found");
  }
  const snapshot = computeProposalTotals(input.data);
  const id = crypto.randomUUID();
  const lines = items.map((i) => ({
    id: crypto.randomUUID(),
    proposalId: id,
    label: i.name,
    quantity: i.quantity,
    unitCostBdt: i.unitCostBdt ?? i.unitPriceBdt,
    unitSellBdt: Math.round(i.unitPriceBdt * (1 + marginPct / 100)),
  }));
  if (
    !money.safeParse(Math.round(snapshot.totalBdt)).success ||
    lines.some((i) => !money.safeParse(i.unitSellBdt).success)
  )
    return failure(400, "Amount too large");
  const [[proposal]] = await db.batch([
    db
      .insert(proposals)
      .values({
        id,
        orgId,
        customerId,
        locale,
        createdBy: session.user.id,
        shareSlug: generateShareSlug(),
        tariffVersion: LTA_TARIFF.version,
        inputs: input.data,
        snapshot,
        totalBdt: Math.round(snapshot.totalBdt),
      })
      .returning(),
    db.insert(proposalItems).values(lines),
  ]);
  return Response.json({ proposal }, { status: 201 });
}
