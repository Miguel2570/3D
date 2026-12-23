import { prisma } from "@/lib/prisma";
import { ColorSchema } from "@/lib/validators";
import { ok, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = ColorSchema.parse(await req.json());
    return ok(await prisma.color.update({ where: { id }, data }));
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.color.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}