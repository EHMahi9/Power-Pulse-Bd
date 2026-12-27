import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, users, accounts } from "@/server/db";
import { authGuard, createSession, failure } from "@/server/auth/session";
import { verifyPassword } from "@/server/auth/crypto";
const schema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1).max(1024),
});
const dummy = ["scrypt", "0".repeat(32), "0".repeat(128)].join("$");
export async function POST(req: Request) {
  const client = await authGuard(req, "login");
  if (client instanceof Response) return client;
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid login");
  const [account] = await getDb()
    .select({ id: users.id, password: accounts.password })
    .from(users)
    .innerJoin(accounts, eq(users.id, accounts.userId))
    .where(
      and(
        eq(users.email, input.data.email),
        eq(accounts.providerId, "credential"),
      ),
    )
    .limit(1);
  const valid = await verifyPassword(
    input.data.password,
    account?.password ?? dummy,
  );
  if (!valid || !account?.password)
    return failure(401, "Invalid email or password");
  await createSession(account.id, client.ip, client.userAgent);
  return Response.json({ authenticated: true });
}
