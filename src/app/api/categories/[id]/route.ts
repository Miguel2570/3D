import { prisma } from "@/lib/prisma";
import { ok, err, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { z } from "zod";

const CategorySchema = z.object({ name: z.string().min(1) });

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name } = CategorySchema.parse(await req.json());
    return ok(await prisma.category.update({ where: { id }, data: { name } }));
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
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0)
      return err(
        "Não é possível eliminar: existem produtos nesta categoria",
        409
      );
    await prisma.category.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}