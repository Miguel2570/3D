"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getCart, clearCart } from "@/lib/cart";
import type { CartItem } from "@/types";

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    address: "",
    notes: "",
  });
  const [result, setResult] = useState<{ reference: string } | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setItems(getCart());
  }, []);

  if (result) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="text-6xl mb-6">📨</div>
        <h1 className="text-2xl font-bold text-gray-900">
          Pedido de orçamento enviado!
        </h1>
        <p className="text-gray-600 mt-2">Referência:</p>
        <p className="text-2xl font-mono font-bold mt-1 text-blue-600">
          {result.reference}
        </p>
        <p className="text-sm text-gray-500 mt-6">
          Vamos analisar o seu pedido e responder por email com o orçamento
          final.
        </p>
        <Link
          href="/"
          className="inline-block mt-8 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  if (items.length === 0)
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">🛒</p>
        <p className="text-gray-500 mb-6">O carrinho está vazio.</p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
        >
          Ver catálogo
        </Link>
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        items: items.map((it) => ({
          productId: it.productId,
          colorId: it.colorId,
          sizeXcm: it.sizeXcm,
          sizeYcm: it.sizeYcm,
          sizeZcm: it.sizeZcm,
          quantity: it.quantity,
        })),
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "Erro ao enviar o pedido");
      return;
    }
    clearCart();
    setResult({ reference: data.reference });
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
        Pedir orçamento
      </h1>
      <p className="text-center text-gray-500 mb-10">
        Deixe os seus dados e responderemos por email com o valor e prazo.
      </p>

      <div className="grid md:grid-cols-5 gap-6">
        {/* Formulário */}
        <form
          onSubmit={submit}
          className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-gray-900">
            Dados de contacto
          </h2>

          <input
            required
            placeholder="Nome completo"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            required
            type="email"
            placeholder="Email (obrigatório — resposta do orçamento)"
            value={form.customerEmail}
            onChange={(e) =>
              setForm({ ...form, customerEmail: e.target.value })
            }
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            placeholder="Telefone (opcional)"
            value={form.customerPhone}
            onChange={(e) =>
              setForm({ ...form, customerPhone: e.target.value })
            }
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            placeholder="Morada de entrega (opcional)"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            placeholder="Notas / observações (opcional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={3}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {submitting ? "A enviar..." : "Enviar pedido de orçamento"}
          </button>
        </form>

        {/* Resumo */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Resumo</h2>
          <ul className="space-y-3">
            {items.map((it, i) => (
              <li key={i} className="flex gap-3">
                {it.image ? (
                  <img
                    src={it.image}
                    className="w-14 h-14 rounded-lg object-cover border border-gray-100"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center">
                    📦
                  </div>
                )}
                <div className="flex-1 min-w-0 text-sm">
                  <p className="font-semibold text-gray-900 truncate">
                    {it.title}
                  </p>
                  <p className="text-gray-600">
                    {it.colorName} · {it.sizeXcm}×{it.sizeYcm}×{it.sizeZcm} cm
                  </p>
                  <p className="text-gray-500">Qtd: {it.quantity}</p>
                </div>
              </li>
            ))}
          </ul>
          <hr className="my-4 border-gray-100" />
          <p className="text-sm text-gray-500">
            O valor final será comunicado por email após análise do pedido.
          </p>
        </div>
      </div>
    </div>
  );
}