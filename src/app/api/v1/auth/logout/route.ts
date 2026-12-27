import { destroyCurrentSession } from "@/server/auth/session";
export async function POST() {
  await destroyCurrentSession();
  return Response.json({ authenticated: false });
}
