"use client";
import { useEffect, useState } from "react";
import type { Color } from "@/types";

const MATERIALS = ["PLA", "PETG", "TPU", "ABS", "ASA"];

export default function ColorsPage() {
  const [colors, setColors] = useState<Color[]>([]);
  const [form, setForm] = useState({
    name: "",
    hex: "#000000",
    material: "PLA",
    extraCost: 0,
    inStock: true,
  });

  const load = () =>
    fetch("/api/colors")
      .then((r) => r.json())
      .then(setColors);

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/colors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({
      name: "",
      hex: "#000000",
      material: "PLA",
      extraCost: 0,
      inStock: true,
    });
    load();
  };

  const toggle = async (c: Color) => {
    await fetch(`/api/colors/${c.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...c, inStock: !c.inStock }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Eliminar cor?")) return;
    await fetch(`/api/colors/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Catálogo de Cores
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {colors.length} {colors.length === 1 ? "cor" : "cores"} registadas
        </p>
      </div>

      <form
        onSubmit={create}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 grid grid-cols-1 md:grid-cols-6 gap-3"
      >
        <input
          required
          placeholder="Nome (ex: Preto)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="color"
          value={form.hex}
          onChange={(e) => setForm({ ...form, hex: e.target.value })}
          className="h-11 w-full rounded-xl border border-gray-200 cursor-pointer"
        />
        <select
          value={form.material}
          onChange={(e) => setForm({ ...form, material: e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {MATERIALS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <input
          type="number"
          step="0.01"
          placeholder="Custo extra €"
          value={form.extraCost}
          onChange={(e) => setForm({ ...form, extraCost: +e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <label className="flex items-center gap-2 text-sm text-gray-900 px-2">
          <input
            type="checkbox"
            checked={form.inStock}
            onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
          />
          Em stock
        </label>
        <button className="bg-blue-600 text-white rounded-xl px-4 py-2.5 font-semibold hover:bg-blue-700 transition">
          Adicionar
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {colors.length === 0 && (
          <p className="text-gray-400 text-sm col-span-full text-center py-10">
            Sem cores. Adicione a primeira acima.
          </p>
        )}
        {colors.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4"
          >
            <span
              className="w-12 h-12 rounded-full border border-gray-200 shrink-0"
              style={{ background: c.hex }}
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">{c.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {c.material} · <code>{c.hex}</code>
              </p>
            </div>
            <button
              onClick={() => toggle(c)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                c.inStock
                  ? "bg-green-100 text-green-800 hover:bg-green-200"
                  : "bg-red-100 text-red-800 hover:bg-red-200"
              }`}
            >
              {c.inStock ? "Em stock" : "Esgotado"}
            </button>
            <button
              onClick={() => remove(c.id)}
              className="text-red-500 hover:text-red-700 text-lg px-1"
              title="Eliminar"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}