import { prisma } from "@/lib/prisma";
import { ProductSchema } from "@/lib/validators";
import { ok, err, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const p = await prisma.product.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: { sizes: true, colors: { include: { color: true } } },
    });
    if (!p) return err("Produto não encontrado", 404);
    return ok({
      ...p,
      images: JSON.parse(p.images || "[]"),
      colors: p.colors.map((c) => c.color),
    });
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = ProductSchema.parse(await req.json());

    await prisma.size.deleteMany({ where: { productId: id } });
    await prisma.productColor.deleteMany({ where: { productId: id } });

    const product = await prisma.product.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId, // ⬅ tem de ser categoryId
        basePrice: data.basePrice,
        printTimeH: data.printTimeH,
        images: JSON.stringify(data.images),
        modelUrl: data.modelUrl || null,
        modelPoster: data.modelPoster || null,
        maxSizeCm: data.maxSizeCm,
        active: data.active,
        sizes: { create: data.sizes },
        colors: { create: data.colorIds.map((cid) => ({ colorId: cid })) },
      },
      include: {
        sizes: true,
        category: true,
        colors: { include: { color: true } },
      },
    });

    return ok(product);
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
    await prisma.product.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}