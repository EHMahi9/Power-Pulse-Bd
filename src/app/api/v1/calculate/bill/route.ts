import {
  BillCalculationInputSchema,
  calculateLtaBill,
} from "@/domain/tariffs/berc-lta";
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  const parsed = BillCalculationInputSchema.safeParse(input);
  if (!parsed.success)
    return Response.json(
      { error: "Invalid input", details: parsed.error.issues },
      { status: 400 },
    );
  return Response.json(calculateLtaBill(parsed.data));
}
