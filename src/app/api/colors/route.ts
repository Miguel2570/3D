import { prisma } from "@/lib/prisma";
import { ColorSchema } from "@/lib/validators";
import { ok, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

export async function GET() {
  try {
    return ok(await prisma.color.findMany({ orderBy: { name: "asc" } }));
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = ColorSchema.parse(await req.json());
    return ok(await prisma.color.create({ data }), 201);
  } catch (e) {
    return handleError(e);
  }
}