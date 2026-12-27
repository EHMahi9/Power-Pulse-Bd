import {
  BackupAndSolarInputSchema,
  calculateBackupAndSolar,
} from "@/domain/solar/engine";
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  const parsed = BackupAndSolarInputSchema.safeParse(input);
  if (!parsed.success)
    return Response.json(
      { error: "Invalid input", details: parsed.error.issues },
      { status: 400 },
    );
  return Response.json(calculateBackupAndSolar(parsed.data));
}
