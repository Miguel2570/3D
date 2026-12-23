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

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (open) setItems(getCart());
    const onUpdate = () => {
      if (open) setItems(getCart());
    };
    window.addEventListener("cart-updated", onUpdate);
    return () => window.removeEventListener("cart-updated", onUpdate);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop com fade */}
      <div
        onClick={onClose}
        aria-hidden={!open}
        className={`fixed inset-0 bg-black/40 z-50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer com slide */}
      <aside
        aria-hidden={!open}
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            🛒 Carrinho ({items.length})
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-900 text-2xl leading-none transition"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-3">🛒</p>
              <p className="text-gray-500">O carrinho está vazio.</p>
              <Link
                href="/"
                onClick={onClose}
                className="inline-block mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
              >
                Ver catálogo
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((it, i) => (
                <li
                  key={i}
                  className="p-3 rounded-xl border border-gray-100 flex gap-3"
                >
                  {it.image ? (
                    <img
                      src={it.image}
                      className="w-16 h-16 rounded-lg object-cover border border-gray-100"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-xl">
                      📦
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">
                      {it.title}
                    </p>
                    <p className="text-xs text-gray-600 flex items-center gap-2 mt-1">
                      <span
                        className="w-3 h-3 rounded-full border"
                        style={{ background: it.colorHex }}
                      />
                      {it.colorName}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {it.sizeXcm}×{it.sizeYcm}×{it.sizeZcm} cm
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => {
                          updateQuantity(i, it.quantity - 1);
                          setItems(getCart());
                        }}
                        className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-sm transition"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-semibold text-gray-900">
                        {it.quantity}
                      </span>
                      <button
                        onClick={() => {
                          updateQuantity(i, it.quantity + 1);
                          setItems(getCart());
                        }}
                        className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-sm transition"
                      >
                        +
                      </button>
                      <button
                        onClick={() => {
                          removeFromCart(i);
                          setItems(getCart());
                        }}
                        className="ml-auto text-red-500 hover:text-red-700 text-lg transition"
                        title="Remover"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t border-gray-100 space-y-2">
            <button
              onClick={() => {
                if (confirm("Esvaziar carrinho?")) {
                  clearCart();
                  setItems([]);
                }
              }}
              className="w-full text-sm text-red-600 hover:underline"
            >
              Esvaziar carrinho
            </button>
            <button
              onClick={() => {
                onClose();
                router.push("/checkout");
              }}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Pedir orçamento →
            </button>
          </div>
        )}
      </aside>
    </>
  );
}