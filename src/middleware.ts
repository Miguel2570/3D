import { NextRequest, NextResponse } from "next/server";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminPage =
    pathname.startsWith("/admin") && pathname !== "/admin/login";

  const isAdminApi =
    (pathname.startsWith("/api/products") && req.method !== "GET") ||
    (pathname.startsWith("/api/colors") && req.method !== "GET") ||
    (pathname.startsWith("/api/orders") && req.method === "GET") ||
    pathname.startsWith("/api/orders/") ||
    pathname.startsWith("/api/upload") ||
    pathname.startsWith("/api/admins");

  if (!isAdminPage && !isAdminApi) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const payload = token ? await verifyToken(token) : null;

  if (!payload) {
    if (pathname.startsWith("/api"))
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  // 🔒 /api/admins só ADMIN
  if (pathname.startsWith("/api/admins") && payload.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Apenas ADMIN pode gerir utilizadores" },
      { status: 403 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};