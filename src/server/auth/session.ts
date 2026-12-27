import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import {
  getDb,
  isDatabaseConfigured,
  sessions,
  users,
  memberships,
  organizations,
} from "@/server/db";
import { checkRateLimit } from "@/server/security/rate-limit";
import { generateSessionToken, hashSessionToken } from "./crypto";

const name = "pp_session";
const options = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 86400,
} as const;

export async function getCurrentSession() {
  if (!isDatabaseConfigured()) return null;
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  const [session] = await getDb()
    .select({
      user: { id: users.id, name: users.name, email: users.email },
      org: {
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
      },
      role: memberships.role,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .innerJoin(memberships, eq(memberships.userId, users.id))
    .innerJoin(organizations, eq(organizations.id, memberships.orgId))
    .where(
      and(
        eq(sessions.token, hashSessionToken(token)),
        gt(sessions.expiresAt, new Date()),
      ),
    )
    .orderBy(memberships.createdAt, memberships.id)
    .limit(1);
  return session ?? null;
}
export async function createSession(
  userId: string,
  ip: string | null,
  userAgent: string | null,
) {
  const token = generateSessionToken();
  await getDb()
    .insert(sessions)
    .values({
      id: crypto.randomUUID(),
      userId,
      ipAddress: ip,
      userAgent,
      token: hashSessionToken(token),
      expiresAt: new Date(Date.now() + options.maxAge * 1000),
    });
  (await cookies()).set(name, token, options);
}
export async function destroyCurrentSession() {
  const jar = await cookies();
  const token = jar.get(name)?.value;
  jar.set(name, "", { ...options, maxAge: 0 });
  if (token && isDatabaseConfigured())
    await getDb()
      .delete(sessions)
      .where(eq(sessions.token, hashSessionToken(token)));
}
export const failure = (status: number, error: string) =>
  Response.json({ error }, { status });
export async function requireSession() {
  if (!isDatabaseConfigured()) return failure(503, "Database unavailable");
  return (await getCurrentSession()) ?? failure(401, "Authentication required");
}
export async function authGuard(req: Request, action: "login" | "register") {
  if (!isDatabaseConfigured()) return failure(503, "Database unavailable");
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip");
  const rate = await checkRateLimit({
    key: action + ":" + (ip ?? "unknown"),
    limit: action === "login" ? 10 : 8,
    windowMs: 600000,
  });
  return rate.allowed
    ? { ip, userAgent: req.headers.get("user-agent") }
    : failure(429, "Too many attempts");
}
