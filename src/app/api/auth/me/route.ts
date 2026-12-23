import { NextRequest, NextResponse } from "next/server";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ role: "USER" });

  const payload = await verifyToken(token);
  if (!payload) return NextResponse.json({ role: "USER" });

  return NextResponse.json({
    role: payload.role || "ADMIN",
    email: payload.email,
  });
}