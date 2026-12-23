import { prisma } from "@/lib/prisma";
import { ok, err, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { z } from "zod";

const PatchSchema = z.object({
  status: z.enum(["PENDING", "PRINTING", "READY", "DELIVERED", "CANCELLED"]),
});

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const o = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!o) return err("Encomenda não encontrada", 404);
    return ok(o);
  } catch (e) {
    return handleError(e);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = PatchSchema.parse(await req.json());
    return ok(await prisma.order.update({ where: { id }, data: { status } }));
  } catch (e) {
    return handleError(e);
  }
}