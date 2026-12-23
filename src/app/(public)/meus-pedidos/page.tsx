"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type OrderItem = {
  id: string;
  productTitle: string;
  colorName: string;
  sizeXcm: number | null;
  sizeYcm: number | null;
  sizeZcm: number | null;
  quantity: number;
};

type Order = {
  id: string;
  reference: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pendente",
  PRINTING: "A imprimir",
  READY: "Pronto",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PRINTING: "bg-blue-100 text-blue-800",
  READY: "bg-green-100 text-green-800",
  DELIVERED: "bg-gray-200 text-gray-800",
  CANCELLED: "bg-red-100 text-red-800",
};

function MyOrdersContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async (emailToSearch: string) => {
    if (!emailToSearch.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/orders/by-email?email=${encodeURIComponent(emailToSearch.trim())}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro na pesquisa");
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialEmail) search(initialEmail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEmail]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Meus pedidos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Introduza o email que usou no pedido para ver o estado das suas
          reservas.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(email);
        }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex gap-3"
      >
        <input
          type="email"
          required
          placeholder="O seu email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          {loading ? "A procurar..." : "Ver pedidos"}
        </button>
      </form>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-xl mb-4">
          ⚠️ {error}
        </p>
      )}

      {orders === null && !loading && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">📦</p>
          <p>Introduza o seu email para ver os pedidos.</p>
        </div>
      )}

      {orders !== null && orders.length === 0 && !loading && (
        <div className="text-center py-16">
          <p className="text-5xl mb-3">🔍</p>
          <p className="text-gray-500">
            Não encontrámos pedidos para esse email.
          </p>
          <Link
            href="/"
            className="inline-block mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
          >
            Ver catálogo
          </Link>
        </div>
      )}

      {orders !== null && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-mono font-bold text-gray-900">
                    {o.reference}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(o.createdAt).toLocaleDateString("pt-PT", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                    STATUS_STYLE[o.status] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {STATUS_LABEL[o.status] || o.status}
                </span>
              </div>

              <ul className="space-y-1.5">
                {o.items.map((it) => (
                  <li key={it.id} className="text-sm text-gray-700">
                    <span className="font-medium">{it.productTitle}</span>
                    {" · "}
                    {it.colorName}
                    {it.sizeZcm && (
                    <>
                        {" · "}
                        {it.sizeZcm} cm
                    </>
                    )}
                    {" · "}
                    Qtd {it.quantity}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <Suspense fallback={<p className="text-center py-12">A carregar...</p>}>
      <MyOrdersContent />
    </Suspense>
  );
}