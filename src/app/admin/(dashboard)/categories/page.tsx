"use client";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; slug: string };

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);

  const load = () =>
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories);

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editing) {
      await fetch(`/api/categories/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      setEditing(null);
    } else {
      await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
    }
    setName("");
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Eliminar categoria?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error || "Erro");
      return;
    }
    load();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
        <p className="text-sm text-gray-500 mt-1">
          {categories.length}{" "}
          {categories.length === 1 ? "categoria" : "categorias"}
        </p>
      </div>

      {/* Formulário */}
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={editing ? "Novo nome" : "Nova categoria"}
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition">
          {editing ? "Guardar" : "Adicionar"}
        </button>
        {editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setName("");
            }}
            className="text-sm text-gray-500 hover:text-gray-700 px-3"
          >
            Cancelar
          </button>
        )}
      </form>

      {/* Tabela */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left p-4 text-gray-700 font-semibold">
                Nome
              </th>
              <th className="text-left p-4 text-gray-700 font-semibold">
                Slug
              </th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="p-10 text-center text-gray-400"
                >
                  Sem categorias. Adicione a primeira acima.
                </td>
              </tr>
            )}
            {categories.map((c) => (
              <tr
                key={c.id}
                className="border-t border-gray-100 hover:bg-gray-50 transition"
              >
                <td className="p-4 text-gray-900 font-semibold">{c.name}</td>
                <td className="p-4 text-gray-500 font-mono text-xs">
                  {c.slug}
                </td>
                <td className="p-4 text-right space-x-3 whitespace-nowrap">
                  <button
                    onClick={() => {
                      setEditing(c);
                      setName(c.name);
                    }}
                    className="text-blue-600 text-sm font-medium hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => remove(c.id)}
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