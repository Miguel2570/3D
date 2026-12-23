"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: string;
  children?: { href: string; label: string; icon: string }[];
};

const NAV: NavItem[] = [
  { href: "/admin", label: "Encomendas", icon: "📦" },
  {
    href: "/admin/products",
    label: "Produtos",
    icon: "🛍️",
    children: [
      { href: "/admin/products/new", label: "Novo produto", icon: "➕" },
    ],
  },
  { href: "/admin/categories", label: "Categorias", icon: "🗂️" },
  { href: "/admin/colors", label: "Cores", icon: "🎨" },
  { href: "/admin/users", label: "Utilizadores", icon: "👥" },
];

function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setRole(d.role))
      .catch(() => setRole("USER"));
  }, []);

  const logout = () => {
    document.cookie = "admin_token=; Max-Age=0; path=/";
    router.push("/admin/login");
  };

  const isSectionActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const isPageActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href;
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-gray-900 text-white flex flex-col">
      <div className="p-5 border-b border-gray-800">
        <h2 className="text-lg font-bold">🖨️ Admin</h2>
        <p className="text-xs text-gray-400 mt-1 truncate">admin@shop.pt</p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV.map((item) => {
          // 🔒 esconder Utilizadores de quem não é ADMIN
          if (item.href === "/admin/users" && role !== "ADMIN") return null;

          const hasChildren = !!item.children?.length;
          const sectionActive = isSectionActive(item.href);
          const childIsActive = hasChildren
            ? item.children!.some((c) => pathname === c.href)
            : false;
          const parentActive = isPageActive(item.href) && !childIsActive;
          const expanded = hasChildren && sectionActive;

          return (
            <div key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${
                  parentActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {hasChildren && (
                  <span
                    className={`text-xs transition-transform ${
                      expanded ? "rotate-90" : ""
                    }`}
                  >
                    ▸
                  </span>
                )}
              </Link>

              {hasChildren && expanded && (
                <div className="ml-6 mt-1 space-y-1 border-l border-gray-700 pl-3">
                  {item.children!.map((child) => {
                    const childActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition ${
                          childActive
                            ? "bg-blue-600 text-white"
                            : "text-gray-400 hover:bg-gray-800 hover:text-white"
                        }`}
                      >
                        <span>{child.icon}</span>
                        <span>{child.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-800">
        <Link
          href="/"
          target="_blank"
          className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 mb-1"
        >
          🌐 Ver loja
        </Link>
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-300 hover:bg-gray-800"
        >
          🚪 Terminar sessão
        </button>
      </div>
    </aside>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={null}>
        <AdminSidebar />
      </Suspense>
      <div className="ml-60 p-8">{children}</div>
    </div>
  );
}