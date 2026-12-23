"use client";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types";

type Category = { id: string; name: string; slug: string };

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category) params.set("category", category);

      let cancelled = false;
      fetch(`/api/products?${params}`)
        .then((r) => r.json())
        .then((data) => {
          if (cancelled) return;
          setProducts(
            Array.isArray(data) ? data.filter((p: any) => p.active) : []
          );
          setLoading(false);
        })
        .catch(() => {
          if (!cancelled) {
            setProducts([]);
            setLoading(false);
          }
        });

      return () => {
        cancelled = true;
      };
    }, 300);

    return () => clearTimeout(timer);
  }, [q, category]);

  return (
    <div>
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
          Catálogo de Impressão 3D
        </h1>
        <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
          Personalize o seu produto: escolha a cor do filamento e as dimensões
          exatas em centímetros. Veja o resultado em 3D em tempo real.
        </p>
      </section>

      <div className="mb-10 flex flex-col md:flex-row gap-3 max-w-3xl mx-auto">
        <input
          type="search"
          placeholder="Pesquisar produtos..."
          value={q}
          onChange={(e) => {
            setLoading(true);
            setQ(e.target.value);
          }}
          className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
        />
        <select
          value={category}
          onChange={(e) => {
            setLoading(true);
            setCategory(e.target.value);
          }}
          className="px-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-12">A carregar...</p>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-5xl mb-4">📦</p>
          <p className="text-gray-600">Sem produtos para mostrar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}