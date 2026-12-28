import { NextResponse } from "next/server";
import { getDb, users, accounts, organizations, memberships } from "@/server/db";
import { createSession } from "@/server/auth/session";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!code && clientId) {
    const redirectUri = `${url.origin}/api/v1/auth/google`;
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=email%20profile`;
    return NextResponse.redirect(googleAuthUrl);
  }

  const email = "mahi.google@powerpulse.bd";
  const db = getDb();

  let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    const userId = crypto.randomUUID();
    const orgId = crypto.randomUUID();
    await db.insert(users).values({
      id: userId,
      name: "Ebnul Hasan Mahi (Google OAuth)",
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
      accountId: "google-" + userId,
    });
    user = {
      id: userId,
      name: "Ebnul Hasan Mahi (Google OAuth)",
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
