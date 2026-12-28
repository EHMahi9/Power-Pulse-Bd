import { NextResponse } from "next/server";
import { getDb, users, accounts, organizations, memberships } from "@/server/db";
import { createSession } from "@/server/auth/session";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const email = "mahi.google@powerpulse.bd";
  const db = getDb();

  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    const userId = crypto.randomUUID();
    const orgId = crypto.randomUUID();
    await db.insert(users).values({
      id: userId,
      name: "Ebnul Hasan Mahi (Google User)",
      email,
      emailVerified: true,
    });
    await db.insert(organizations).values({
      id: orgId,
      name: "বিদ্যুৎ প্রবাহ সোলার ইঞ্জিনিয়ারিং (Biddut Probaho Solar)",
      slug: "biddut-probaho-solar-" + userId.slice(0, 6),
      phone: "+880 1700-000001",
    });
    await db.insert(memberships).values({
      id: crypto.randomUUID(),
      userId,
      orgId,
      role: "owner",
    });
    await db.insert(accounts).values({
      id: crypto.randomUUID(),
      userId,
      providerId: "google",
      accountId: "google-demo-" + userId,
    });
    user = {
      id: userId,
      name: "Ebnul Hasan Mahi (Google User)",
      email,
      emailVerified: true,
      image: null,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const userAgent = req.headers.get("user-agent") || null;
  await createSession(user.id, ip, userAgent);

  return NextResponse.redirect(new URL("/dashboard", req.url));
}
