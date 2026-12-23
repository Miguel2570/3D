import { prisma } from "@/lib/prisma";
import { ProductSchema } from "@/lib/validators";
import { ok, handleError, slugify } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/products?category=&q=
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const q = searchParams.get("q");

    const products = await prisma.product.findMany({
      where: {
        active: true,
        ...(category ? { category: { name: category } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { description: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        sizes: true,
        category: true,
        colors: { include: { color: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok(
      products.map((p) => ({
        ...p,
        images: JSON.parse(p.images || "[]"),
        colors: p.colors.map((c) => c.color),
      }))
    );
  } catch (e) {
    return handleError(e);
  }
}

// POST /api/products (admin)
export async function POST(req: NextRequest) {
  try {
    const data = ProductSchema.parse(await req.json());
    const slug = slugify(data.title) + "-" + Date.now().toString(36);

    const product = await prisma.product.create({
      data: {
        slug,
        title: data.title,
        description: data.description,
        categoryId: data.categoryId, // ⬅ agora é categoryId, não category
        basePrice: data.basePrice,
        printTimeH: data.printTimeH,
        images: JSON.stringify(data.images),
        modelUrl: data.modelUrl || null,
        modelPoster: data.modelPoster || null,
        maxSizeCm: data.maxSizeCm,
        active: data.active,
        sizes: { create: data.sizes },
        colors: { create: data.colorIds.map((id) => ({ colorId: id })) },
      },
      include: {
        sizes: true,
        category: true,
        colors: { include: { color: true } },
      },
    });

    return ok(product, 201);
  } catch (e) {
    return handleError(e);
  }
}