import { prisma } from "@/lib/prisma";
import { ok, handleError, slugify } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { z } from "zod";

const CategorySchema = z.object({ name: z.string().min(1) });

export async function GET() {
  try {
    return ok(await prisma.category.findMany({ orderBy: { name: "asc" } }));
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name } = CategorySchema.parse(await req.json());

    const base = slugify(name); // "Natal" -> "natal"

    // Vê se já existe algum slug com esse prefixo
    const existing = await prisma.category.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });

    let slug = base;
    if (existing.some((c) => c.slug === base)) {
      // Já existe → adiciona sufixo numérico incremental
      let n = 2;
      while (existing.some((c) => c.slug === `${base}-${n}`)) n++;
      slug = `${base}-${n}`;
    }

    return ok(
      await prisma.category.create({ data: { name, slug } }),
      201
    );
  } catch (e) {
    return handleError(e);
  }
}