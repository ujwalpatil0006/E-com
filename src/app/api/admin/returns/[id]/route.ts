import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/guards";
import { CheckoutError, updateReturnStatus } from "@/server/services/admin";

const schema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "COMPLETED"]),
  refundAmount: z.number().int().min(0).optional(),
  note: z.string().trim().max(400).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 422 });
  }

  const { id } = await params;

  try {
    const result = await updateReturnStatus({
      returnId: id,
      status: parsed.data.status,
      refundAmount: parsed.data.refundAmount,
      note: parsed.data.note,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("admin return update failed", error);
    return NextResponse.json({ error: "Could not update this return." }, { status: 500 });
  }
}
