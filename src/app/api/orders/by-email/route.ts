import { prisma } from "@/lib/prisma";
import { ok, err, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (!email) {
      return err("Email obrigatório", 400);
    }

    const orders = await prisma.order.findMany({
      where: { customerEmail: { equals: email, mode: "insensitive" } },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return ok(orders);
  } catch (e) {
    return handleError(e);
  }
}