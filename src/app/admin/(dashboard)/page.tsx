"use client";
import { useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import type { OrderStatus } from "@/types";

type OrderItem = {
  id: string;
  productTitle: string;
  colorName: string;
  sizeLabel: string | null;
  sizeXcm: number | null;
  sizeYcm: number | null;
  sizeZcm: number | null;
  quantity: number;
  product?: {
    images: string;
    modelUrl: string | null;
  };
};

type Order = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  address: string | null;
  notes: string | null;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
};

const STATUSES: OrderStatus[] = [
  "PENDING",
  "PRINTING",
  "READY",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  const load = () => {
    const q = filter ? `?status=${filter}` : "";
    fetch(`/api/orders${q}`)
      .then((r) => r.json())
      .then(setOrders);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const updateStatus = async (id: string, status: OrderStatus) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
    if (selected?.id === id) setSelected({ ...selected, status });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Pedidos de orçamento
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {orders.length}{" "}
            {orders.length === 1 ? "pedido" : "pedidos"}
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todas</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Tabela */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Ref
                </th>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Cliente
                </th>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Itens
                </th>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="p-10 text-center text-gray-400"
                  >
                    Sem pedidos para mostrar.
                  </td>
                </tr>
              )}
              {orders.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelected(o)}
                  className={`border-t border-gray-100 cursor-pointer transition ${
                    selected?.id === o.id
                      ? "bg-blue-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <td className="p-4 font-mono text-gray-900 text-xs">
                    {o.reference}
                  </td>
                  <td className="p-4 text-gray-900">{o.customerName}</td>
                  <td className="p-4 text-gray-600">
                    {o.items.length}{" "}
                    {o.items.length === 1 ? "item" : "itens"}
                  </td>
                  <td className="p-4">
                    <OrderStatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detalhe */}
        {selected ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
            <h2 className="font-bold text-lg text-gray-900">
              {selected.reference}
            </h2>
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              <p className="font-medium text-gray-900">
                {selected.customerName}
              </p>
              <p>{selected.customerEmail}</p>
              {selected.customerPhone && <p>{selected.customerPhone}</p>}
              {selected.address && <p>{selected.address}</p>}
            </div>
            {selected.notes && (
              <p className="text-sm bg-yellow-50 border border-yellow-100 p-3 rounded-xl mt-3 text-gray-800">
                📝 {selected.notes}
              </p>
            )}

            <h3 className="font-semibold mt-5 mb-2 text-gray-900">
              A imprimir
            </h3>
            <ul className="space-y-2">
              {selected.items.map((it) => {
                // extrair a primeira imagem do produto (images é JSON string)
                let firstImage: string | null = null;
                try {
                  const arr = JSON.parse(it.product?.images || "[]");
                  if (Array.isArray(arr) && arr.length > 0) firstImage = arr[0];
                } catch {
                  firstImage = null;
                }

                return (
                  <li
                    key={it.id}
                    className="p-3 bg-gray-50 rounded-xl text-sm flex gap-3"
                  >
                    {firstImage ? (
                      <img
                        src={firstImage}
                        alt={it.productTitle}
                        className="w-14 h-14 rounded-lg object-cover border border-gray-200 shrink-0"
                      />
                    ) : it.product?.modelUrl ? (
                      <div className="w-14 h-14 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-xl shrink-0">
                        🧊
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center text-xl text-gray-400 shrink-0">
                        📦
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {it.productTitle}
                      </p>
                      <p className="text-gray-600 mt-0.5">
                        {it.colorName}
                        {it.sizeZcm && <> · {it.sizeZcm} cm</>}
                        {!it.sizeZcm && it.sizeLabel && ` · ${it.sizeLabel}`}
                      </p>
                      <p className="text-gray-500 mt-0.5">Qtd: {it.quantity}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <label className="block font-semibold mt-5 mb-2 text-sm text-gray-900">
              Estado
            </label>
            <select
              value={selected.status}
              onChange={(e) =>
                updateStatus(selected.id, e.target.value as OrderStatus)
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center text-gray-400 h-fit">
            <p className="text-4xl mb-2">👈</p>
            <p className="text-sm">Selecione um pedido</p>
          </div>
        )}
      </div>
    </div>
  );
}