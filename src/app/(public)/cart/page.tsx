"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} from "@/lib/cart";
import type { CartItem } from "@/types";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    setItems(getCart());
  }, []);

  const remove = (i: number) => {
    removeFromCart(i);
    setItems(getCart());
  };

  const changeQty = (i: number, qty: number) => {
    updateQuantity(i, qty);
    setItems(getCart());
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-6xl mb-4">🛒</p>
        <h1 className="text-2xl font-bold text-gray-900">
          O carrinho está vazio
        </h1>
        <p className="text-gray-500 mt-2">
          Ainda não adicionou nenhum produto.
        </p>
        <Link
          href="/"
          className="inline-block mt-8 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Carrinho</h1>
          <p className="text-sm text-gray-500 mt-1">
            {items.length} {items.length === 1 ? "item" : "itens"}
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm("Esvaziar o carrinho?")) {
              clearCart();
              setItems([]);
            }
          }}
          className="text-sm text-red-600 hover:underline"
        >
          Esvaziar carrinho
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {items.map((it, i) => (
          <div key={i} className="p-4 flex items-center gap-4">
            {it.image ? (
              <img
                src={it.image}
                className="w-20 h-20 rounded-xl object-cover border border-gray-100"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center text-2xl">
                📦
              </div>
            )}

            <div className="flex-1 min-w-0">
              <Link
                href={`/products/${it.productId}`}
                className="font-semibold text-gray-900 hover:underline"
              >
                {it.title}
              </Link>
              <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                <span
                  className="w-3 h-3 rounded-full border"
                  style={{ background: it.colorHex }}
                />
                {it.colorName}
              </p>
              <p className="text-sm text-gray-600 mt-0.5">
                {it.sizeXcm} × {it.sizeYcm} × {it.sizeZcm} cm
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => changeQty(i, it.quantity - 1)}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold"
              >
                −
              </button>
              <span className="w-8 text-center font-semibold text-gray-900">
                {it.quantity}
              </span>
              <button
                onClick={() => changeQty(i, it.quantity + 1)}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold"
              >
                +
              </button>
            </div>

            <button
              onClick={() => remove(i)}
              className="text-red-500 hover:text-red-700 text-lg px-2"
              title="Remover"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition"
        >
          ← Continuar a ver
        </Link>
        <button
          onClick={() => router.push("/checkout")}
          className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          Pedir orçamento →
        </button>
      </div>
    </div>
  );
}