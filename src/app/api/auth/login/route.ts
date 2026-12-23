import { prisma } from "@/lib/prisma";
import { verifyPassword, signToken, COOKIE_NAME } from "@/lib/auth";
import { LoginSchema } from "@/lib/validators";
import { handleError, err } from "@/lib/api-helpers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = LoginSchema.parse(await req.json());

    const admin = await prisma.admin.findUnique({
      where: { email: body.email },
    });

    if (!admin || !(await verifyPassword(body.password, admin.passwordHash)))
      return err("Credenciais inválidas", 401);

    const token = await signToken({
      sub: admin.id,
      email: admin.email,
      role: "ADMIN",
    });

    const res = NextResponse.json({ ok: true, email: admin.email, role: "ADMIN" });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (e) {
    return handleError(e);
  }
}