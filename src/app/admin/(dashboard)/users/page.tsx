"use client";
import { useEffect, useMemo, useState } from "react";

type Admin = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
};

const ROLES = ["ADMIN", "USER"];

export default function UsersPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Admin | null>(null);
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    role: "USER",
  });
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const load = async () => {
    try {
      const res = await fetch("/api/admins");
      const data = await res.json();
      if (!res.ok || !Array.isArray(data)) {
        setLoadError(data?.error || `Erro ${res.status}`);
        setAdmins([]);
        return;
      }
      setLoadError("");
      setAdmins(data);
    } catch {
      setLoadError("Erro ao carregar utilizadores");
      setAdmins([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (a) =>
        a.email.toLowerCase().includes(q) ||
        (a.name || "").toLowerCase().includes(q)
    );
  }, [admins, query]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Erro");
      return;
    }
    setForm({ email: "", password: "", name: "", role: "USER" });
    load();
  };

  const updateRole = async (id: string, role: string) => {
    await fetch(`/api/admins/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    load();
    if (selected?.id === id) setSelected({ ...selected, role });
  };

  const remove = async (id: string) => {
    if (!confirm("Eliminar utilizador?")) return;
    await fetch(`/api/admins/${id}`, { method: "DELETE" });
    setSelected(null);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Utilizadores</h1>
        <p className="text-sm text-gray-500 mt-1">
          {admins.length} {admins.length === 1 ? "utilizador" : "utilizadores"}
        </p>
      </div>

      {loadError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">
          ⚠️ {loadError}
        </div>
      )}

      {/* Criar utilizador */}
      <form
        onSubmit={create}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900"
        />
        <input
          required
          type="password"
          placeholder="Password (mín 6)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900"
        />
        <input
          placeholder="Nome (opcional)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900"
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900"
        >
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button className="bg-blue-600 text-white rounded-xl px-4 py-2.5 font-semibold hover:bg-blue-700 transition">
          Adicionar
        </button>
      </form>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-xl mb-4">
          {error}
        </p>
      )}

      {/* Pesquisa */}
      <div className="mb-4 max-w-sm">
        <input
          type="search"
          placeholder="Pesquisar por email ou nome..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Lista */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Email
                </th>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Nome
                </th>
                <th className="text-left p-4 text-gray-700 font-semibold">
                  Role
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="p-10 text-center text-gray-400"
                  >
                    {query
                      ? "Nenhum resultado para a pesquisa."
                      : "Sem utilizadores."}
                  </td>
                </tr>
              )}
              {filtered.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => setSelected(a)}
                  className={`border-t border-gray-100 cursor-pointer transition ${
                    selected?.id === a.id
                      ? "bg-blue-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <td className="p-4 text-gray-900 font-medium">{a.email}</td>
                  <td className="p-4 text-gray-600">{a.name || "—"}</td>
                  <td className="p-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-semibold ${
                        a.role === "ADMIN"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {a.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detalhe / Editar role */}
        {selected ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
            <h2 className="font-bold text-lg text-gray-900">
              {selected.email}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {selected.name || "Sem nome"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Criado em{" "}
              {new Date(selected.createdAt).toLocaleDateString("pt-PT")}
            </p>

            <label className="block font-semibold mt-5 mb-2 text-sm text-gray-900">
              Role
            </label>
            <select
              value={selected.role}
              onChange={(e) => updateRole(selected.id, e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <p className="text-xs text-gray-500 mt-2">
              {selected.role === "ADMIN"
                ? "✅ Acesso total ao painel e à gestão de utilizadores."
                : "Apenas acesso básico ao painel. Sem permissão para gerir utilizadores."}
            </p>

            <button
              onClick={() => remove(selected.id)}
              className="w-full mt-5 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition"
            >
              Eliminar utilizador
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center text-gray-400 h-fit">
            <p className="text-4xl mb-2">👈</p>
            <p className="text-sm">Selecione um utilizador</p>
          </div>
        )}
      </div>
    </div>
  );
}