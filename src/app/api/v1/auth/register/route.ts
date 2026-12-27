import { z } from "zod";
import {
  getDb,
  users,
  accounts,
  organizations,
  memberships,
} from "@/server/db";
import { authGuard, createSession, failure } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/crypto";
const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(1024),
  orgName: z.string().trim().min(1).max(160).optional(),
});
export async function POST(req: Request) {
  const client = await authGuard(req, "register");
  if (client instanceof Response) return client;
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid registration");
  const { name, email, password, orgName } = input.data;
  const userId = crypto.randomUUID(),
    orgId = crypto.randomUUID();
  const db = getDb();
  const hash = await hashPassword(password);
  try {
    await db.batch([
      db.insert(users).values({ id: userId, name, email }),
      db
        .insert(accounts)
        .values({
          id: crypto.randomUUID(),
          userId,
          providerId: "credential",
          accountId: userId,
          password: hash,
        }),
      db
        .insert(organizations)
        .values({ id: orgId, name: orgName ?? name, slug: orgId }),
      db
        .insert(memberships)
        .values({ id: crypto.randomUUID(), orgId, userId, role: "owner" }),
    ]);
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (
      [error, cause].some(
        (e) =>
          typeof e === "object" &&
          e !== null &&
          "code" in e &&
          e.code === "23505",
      )
    )
      return failure(409, "Email already registered");
    throw error;
  }
  await createSession(userId, client.ip, client.userAgent);
  return Response.json({ authenticated: true }, { status: 201 });
}
