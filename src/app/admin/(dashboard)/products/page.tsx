"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Product } from "@/types";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);

  const load = () =>
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts);

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm("Eliminar produto?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-sm text-gray-500 mt-1">
            {products.length}{" "}
            {products.length === 1 ? "produto" : "produtos"}
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          + Novo produto
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="p-4 w-20"></th>
              <th className="text-left p-4 text-gray-700 font-semibold">
                Título
              </th>
              <th className="text-left p-4 text-gray-700 font-semibold">
                Categoria
              </th>
              <th className="text-left p-4 text-gray-700 font-semibold">
                Máx. cm
              </th>
              <th className="text-left p-4 text-gray-700 font-semibold">3D</th>
              <th className="text-left p-4 text-gray-700 font-semibold">
                Ativo
              </th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-10 text-center text-gray-400"
                >
                  Sem produtos. Crie o primeiro clicando em{" "}
                  <b>+ Novo produto</b>.
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-t border-gray-100 hover:bg-gray-50 transition"
              >
                <td className="p-3">
                  {p.images && p.images[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="w-14 h-14 rounded-xl object-cover border border-gray-200 bg-gray-50"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-xl text-gray-400">
                      📦
                    </div>
                  )}
                </td>
                <td className="p-4 font-semibold text-gray-900">{p.title}</td>
                <td className="p-4 text-gray-700">
                  {p.category?.name ?? "—"}
                </td>
                <td className="p-4 text-gray-700">{p.maxSizeCm}</td>
                <td className="p-4">
                  {p.modelUrl ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-gray-300">—</span>
                  )}
                </td>
                <td className="p-4">
                  {p.active ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-red-500">❌</span>
                  )}
                </td>
                <td className="p-4 text-right space-x-3 whitespace-nowrap">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="text-blue-600 text-sm font-medium hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => remove(p.id)}
                    className="text-red-600 text-sm font-medium hover:underline"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}