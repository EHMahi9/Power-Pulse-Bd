import { eq } from "drizzle-orm";
import {
  getDb,
  isDatabaseConfigured,
  proposals as p,
  organizations,
  proposalItems as i,
} from "@/server/db";
import { failure } from "@/server/auth/session";
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!isDatabaseConfigured()) return failure(503, "Database unavailable");
  const { slug } = await params;
  const db = getDb();
  const [row] = await db
    .select({
      id: p.id,
      orgName: organizations.name,
      locale: p.locale,
      totalBdt: p.totalBdt,
      createdAt: p.createdAt,
      tariffVersion: p.tariffVersion,
    })
    .from(p)
    .innerJoin(organizations, eq(p.orgId, organizations.id))
    .where(eq(p.shareSlug, slug))
    .limit(1);
  if (!row) return failure(404, "Proposal not found");
  const { id, ...proposal } = row;
  const items = await db
    .select({
      label: i.label,
      quantity: i.quantity,
      unitSellBdt: i.unitSellBdt,
    })
    .from(i)
    .where(eq(i.proposalId, id));
  return Response.json({ proposal: { ...proposal, items } });
}
