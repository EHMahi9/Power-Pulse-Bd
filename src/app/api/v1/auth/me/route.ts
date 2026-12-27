import { getCurrentSession } from "@/server/auth/session";
import { isDatabaseConfigured } from "@/server/db";
export async function GET() {
  const session = await getCurrentSession();
  return Response.json({
    authenticated: !!session,
    dbConfigured: isDatabaseConfigured(),
    user: session?.user ?? null,
    org: session?.org ?? null,
    role: session?.role ?? null,
  });
}
