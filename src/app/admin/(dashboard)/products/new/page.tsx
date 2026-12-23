"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Color } from "@/types";

type Category = { id: string; name: string };
type SizeDraft = { label: string; extraCost: number };

export default function NewProduct() {
  const [colors, setColors] = useState<Color[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [basePrice, setBasePrice] = useState(0);
  const [printTimeH, setPrintTimeH] = useState<number | "">("");
  const [images, setImages] = useState<string[]>([]);
  const [modelUrl, setModelUrl] = useState<string>("");
  const [sizes, setSizes] = useState<SizeDraft[]>([]);
  const [colorIds, setColorIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploadingModel, setUploadingModel] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragModel, setDragModel] = useState(false);
  const [dragImage, setDragImage] = useState(false);

  const modelInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();

  useEffect(() => {
    fetch("/api/colors")
      .then((r) => r.json())
      .then(setColors)
      .catch(() => {});
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  const readJsonSafe = async (res: Response) => {
    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Resposta inválida do servidor (${res.status})`);
    }
  };

  const upload = async (file: File) => {
    setUploadingImage(true);
    setUploadError("");
    try {
      const signRes = await fetch("/api/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type || "application/octet-stream",
        }),
      });
      const signData = await signRes.json();
      if (!signRes.ok || !signData.uploadUrl) {
        throw new Error(signData.error || `Erro ${signRes.status} ao assinar`);
      }

      const uploadRes = await fetch(signData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!uploadRes.ok) throw new Error(`Erro ${uploadRes.status} no upload`);

      setImages((prev) => [...prev, signData.publicUrl]);
    } catch (err) {
      setUploadError(
        "Erro no upload da imagem: " +
          (err instanceof Error ? err.message : String(err))
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const uploadModel = async (file: File) => {
    setUploadingModel(true);
    setUploadError("");
    try {
      const signRes = await fetch("/api/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type || "application/octet-stream",
        }),
      });
      const signData = await signRes.json();
      if (!signRes.ok || !signData.uploadUrl) {
        throw new Error(signData.error || `Erro ${signRes.status} ao assinar`);
      }

      const uploadRes = await fetch(signData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!uploadRes.ok) throw new Error(`Erro ${uploadRes.status} no upload`);

      setModelUrl(signData.publicUrl);
    } catch (err) {
      setUploadError(
        "Erro no upload do modelo 3D: " +
          (err instanceof Error ? err.message : String(err))
      );
    } finally {
      setUploadingModel(false);
    }
  };

  const addSize = () => setSizes([...sizes, { label: "", extraCost: 0 }]);
  const setSize = (i: number, patch: Partial<SizeDraft>) =>
    setSizes(sizes.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const removeSize = (i: number) =>
    setSizes(sizes.filter((_, idx) => idx !== i));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!categoryId) {
      setError("Escolhe uma categoria");
      return;
    }

    const safeBasePrice = Number.isFinite(basePrice) ? basePrice : 0;
    const safePrintTimeH =
      printTimeH === "" || !Number.isFinite(Number(printTimeH))
        ? undefined
        : Number(printTimeH);

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        basePrice: safeBasePrice,
        printTimeH: safePrintTimeH,
        maxSizeCm: 26, // 👈 fixo
        images,
        modelUrl: modelUrl || undefined,
        sizes: sizes
          .filter((s) => s.label.trim())
          .map((s) => ({
            label: s.label.trim(),
            extraCost: Number.isFinite(s.extraCost) ? s.extraCost : 0,
          })),
        colorIds,
        active: true,
      }),
    });

    if (res.ok) {
      router.push("/admin/products");
    } else {
      const text = await res.text();
      let d: any = {};
      try {
        d = text ? JSON.parse(text) : {};
      } catch {
        d = { error: `Erro ${res.status}` };
      }
      if (d.issues && Array.isArray(d.issues)) {
        const msgs = d.issues
          .map((i: any) => `${i.path?.join(".") || "?"}: ${i.message}`)
          .join("; ");
        setError(`${d.error || "Validação falhou"} — ${msgs}`);
      } else {
        setError(d.error || "Erro ao criar produto");
      }
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Novo Produto</h1>
        <p className="text-sm text-gray-500 mt-1">
          Preencha os dados do produto. Os preços são internos e não aparecem ao cliente.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* SECÇÃO 1 — Informação básica */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Informação básica</h2>

          <div>
            <label className="font-semibold block mb-1.5 text-gray-700 text-sm">
              Título
            </label>
            <input
              required
              placeholder="Ex: Vaso Geométrico"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className="font-semibold block mb-1.5 text-gray-700 text-sm">
              Descrição
            </label>
            <textarea
              required
              placeholder="Descreva o produto..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={inputCls}
            />
          </div>

          <div>
            <label className="font-semibold block mb-1.5 text-gray-700 text-sm">
              Categoria
            </label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputCls}
            >
              <option value="">— Escolhe categoria —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* SECÇÃO 2 — Valores internos */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Valores internos</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold block mb-1.5 text-gray-700 text-sm">
                Valor interno (€)
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={basePrice || ""}
                onChange={(e) =>
                  setBasePrice(e.target.value === "" ? 0 : +e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="font-semibold block mb-1.5 text-gray-700 text-sm">
                Tempo máx. (h)
              </label>
              <input
                type="number"
                min={1}
                placeholder="Ex: 6"
                value={printTimeH}
                onChange={(e) =>
                  setPrintTimeH(e.target.value === "" ? "" : +e.target.value)
                }
                className={inputCls}
              />
            </div>
          </div>
        </section>

        {/* SECÇÃO 3 — Modelo 3D */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Modelo 3D</h2>
            <p className="text-xs text-gray-500">
              Ficheiro .glb ou .gltf — aparece no visualizador 3D da loja.
            </p>
          </div>

          <input
            ref={modelInputRef}
            type="file"
            accept=".glb,.gltf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadModel(f);
              e.target.value = "";
            }}
            className="hidden"
          />
          <div
            onClick={() => modelInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragModel(true);
            }}
            onDragLeave={() => setDragModel(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragModel(false);
              const f = e.dataTransfer.files?.[0];
              if (f) uploadModel(f);
            }}
            className={`cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition ${
              dragModel
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-blue-400 hover:bg-gray-50"
            }`}
          >
            {uploadingModel ? (
              <p className="text-sm text-gray-500">A carregar...</p>
            ) : modelUrl ? (
              <div className="text-sm text-green-700">
                <p className="font-medium">✅ Modelo carregado</p>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {modelUrl}
                </p>
              </div>
            ) : (
              <>
                <p className="text-3xl">📦</p>
                <p className="text-sm text-gray-600 mt-1">
                  Clique ou arraste um ficheiro <b>.glb</b> para aqui
                </p>
              </>
            )}
          </div>
          {modelUrl && (
            <button
              type="button"
              onClick={() => setModelUrl("")}
              className="text-xs text-red-600 hover:underline"
            >
              Remover modelo
            </button>
          )}
        </section>

        {/* SECÇÃO 4 — Imagens */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Imagens</h2>
            <p className="text-xs text-gray-500">
              Imagens de fallback (mostradas se o modelo 3D não carregar).
            </p>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
            className="hidden"
          />
          <div
            onClick={() => imageInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragImage(true);
            }}
            onDragLeave={() => setDragImage(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragImage(false);
              Array.from(e.dataTransfer.files || []).forEach((f) => {
                if (f.type.startsWith("image/")) upload(f);
              });
            }}
            className={`cursor-pointer border-2 border-dashed rounded-xl p-4 text-center transition ${
              dragImage
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-blue-400 hover:bg-gray-50"
            }`}
          >
            {uploadingImage ? (
              <p className="text-sm text-gray-500">A carregar...</p>
            ) : images.length === 0 ? (
              <>
                <p className="text-3xl">🖼️</p>
                <p className="text-sm text-gray-600 mt-1">
                  Clique ou arraste imagens para aqui
                </p>
              </>
            ) : (
              <div className="flex gap-2 flex-wrap justify-center">
                {images.map((url, i) => (
                  <div key={i} className="relative">
                    <img
                      src={url}
                      className="w-20 h-20 rounded-xl object-cover border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImages(images.filter((_, idx) => idx !== i));
                      }}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 text-xs shadow"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <p className="w-full text-xs text-gray-400 mt-1">
                  Clique ou arraste para adicionar mais
                </p>
              </div>
            )}
          </div>
        </section>

        {/* SECÇÃO 5 — Tamanhos fixos */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Tamanhos fixos <span className="text-sm font-normal text-gray-400">(opcional)</span>
              </h2>
              <p className="text-xs text-gray-500">
                Se o produto tiver tamanhos pré-definidos além da altura livre.
              </p>
            </div>
            <button
              type="button"
              onClick={addSize}
              className="text-blue-600 text-sm font-semibold hover:underline shrink-0"
            >
              + Adicionar
            </button>
          </div>

          {sizes.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">
              Nenhum tamanho fixo definido.
            </p>
          ) : (
            sizes.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input
                  placeholder="Ex: Médio"
                  value={s.label}
                  onChange={(e) => setSize(i, { label: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-gray-900"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="+€"
                  value={s.extraCost}
                  onChange={(e) => setSize(i, { extraCost: +e.target.value })}
                  className="w-24 px-3 py-2 border border-gray-200 rounded-xl text-gray-900"
                />
                <button
                  type="button"
                  onClick={() => removeSize(i)}
                  className="text-red-500 px-2 text-xl"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </section>

        {/* SECÇÃO 6 — Cores */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Cores disponíveis
            </h2>
            <p className="text-xs text-gray-500">
              Escolha as cores de filamento que o cliente pode selecionar.
            </p>
          </div>

          {colors.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">
              Ainda não há cores registadas. Crie em <b>Cores</b>.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {colors.map((c) => {
                const selected = colorIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setColorIds(
                        selected
                          ? colorIds.filter((id) => id !== c.id)
                          : [...colorIds, c.id]
                      )
                    }
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition text-left ${
                      selected
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full border-2 shrink-0 ${
                        selected ? "border-blue-500" : "border-gray-200"
                      }`}
                      style={{ background: c.hex }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">
                        {c.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {c.material}
                        {!c.inStock && " · Esgotado"}
                      </p>
                    </div>
                    <span
                      className={`text-lg shrink-0 transition ${
                        selected ? "opacity-100 text-blue-600" : "opacity-0"
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {uploadError && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-xl">
            ⚠️ {uploadError}
          </p>
        )}
        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-xl">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition">
            Criar produto
          </button>
        </div>
      </form>
    </div>
  );
}