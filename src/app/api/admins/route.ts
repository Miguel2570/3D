import { prisma } from "@/lib/prisma";
import { ok, err, handleError } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";

const CreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  role: z.enum(["ADMIN", "USER"]).default("USER"),
});

export async function GET() {
  try {
    const admins = await prisma.admin.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
    return ok(admins);
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = CreateSchema.parse(await req.json());
    const exists = await prisma.admin.findUnique({ where: { email: data.email } });
    if (exists) return err("Email já registado", 409);

    const admin = await prisma.admin.create({
      data: {
        email: data.email,
        passwordHash: await bcrypt.hash(data.password, 10),
        name: data.name,
        role: data.role,
      },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    return ok(admin, 201);
  } catch (e) {
    return handleError(e);
  }
}