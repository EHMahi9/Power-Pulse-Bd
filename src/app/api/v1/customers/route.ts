import { eq } from "drizzle-orm";
import { z } from "zod";
import { customers, getDb } from "@/server/db";
import { requireSession, failure } from "@/server/auth/session";
const schema = z.object({
  name: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(1).max(32),
  districtCode: z.string().optional(),
  address: z.string().max(500).optional(),
  sanctionedLoadKw: z.number().positive().optional(),
});
export async function GET() {
  const session = await requireSession();
  if (session instanceof Response) return session;
  return Response.json({
    customers: await getDb()
      .select()
      .from(customers)
      .where(eq(customers.orgId, session.org.id)),
  });
}
export async function POST(req: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  if (session.role === "viewer") return failure(403, "Read only");
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid customer");
  const [customer] = await getDb()
    .insert(customers)
    .values({ ...input.data, id: crypto.randomUUID(), orgId: session.org.id })
    .returning();
  return Response.json({ customer }, { status: 201 });
}
