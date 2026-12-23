import { prisma } from "@/lib/prisma";
import { ok, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { z } from "zod";

const UpdateSchema = z.object({
  name: z.string().optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = UpdateSchema.parse(await req.json());

    const admin = await prisma.admin.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.role !== undefined ? { role: data.role } : {}),
      },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    return ok(admin);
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
    await prisma.admin.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}