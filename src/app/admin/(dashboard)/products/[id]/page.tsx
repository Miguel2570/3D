"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Color, Size } from "@/types";

type Category = { id: string; name: string };
type SizeDraft = { label: string; extraCost: number };

function EditProductContent() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [colors, setColors] = useState<Color[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [basePrice, setBasePrice] = useState(0);
  const [printTimeH, setPrintTimeH] = useState<number | "">("");
  const [images, setImages] = useState<string[]>([]);
  const [modelUrl, setModelUrl] = useState("");
  const [sizes, setSizes] = useState<SizeDraft[]>([]);
  const [colorIds, setColorIds] = useState<string[]>([]);
  const [active, setActive] = useState(true);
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

  useEffect(() => {
    if (!id) return;

    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((p) => {
        setTitle(p.title);
        setDescription(p.description);
        setCategoryId(p.categoryId ?? p.category?.id ?? "");
        setBasePrice(p.basePrice);
        setPrintTimeH(p.printTimeH ?? "");
        setImages(p.images ?? []);
        setModelUrl(p.modelUrl || "");
        setActive(p.active);
        setSizes(
          (p.sizes ?? []).map((s: Size) => ({
            label: s.label,
            extraCost: s.extraCost,
          }))
        );
        setColorIds((p.colors ?? []).map((c: Color) => c.id));
      });
  }, [id]);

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError("");

    if (!categoryId) {
      setError("Escolhe uma categoria");
      return;
    }

    const safeBasePrice = Number.isFinite(basePrice) ? basePrice : 0;

    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        basePrice: safeBasePrice,
        printTimeH:
          printTimeH === "" || !Number.isFinite(Number(printTimeH))
            ? undefined
            : Number(printTimeH),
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
        active,
      }),
    });

    if (res.ok) {
      router.push("/admin/products");
    } else {
      const d = await readJsonSafe(res).catch(() => ({}));
      setError(d.error || "Erro ao guardar alterações");
    }
  };

  const inputCls =
    "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar Produto</h1>
        <p className="text-sm text-gray-500 mt-1">
          Altere os dados do produto. Os preços são internos.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
      >
        <div>
          <label className="font-semibold block mb-2 text-gray-900 text-sm">
            Título
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className="font-semibold block mb-2 text-gray-900 text-sm">
            Descrição
          </label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={inputCls}
          />
        </div>

        <div>
          <label className="font-semibold block mb-2 text-gray-900 text-sm">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-semibold block mb-2 text-gray-900 text-sm">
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
            <label className="font-semibold block mb-2 text-gray-900 text-sm">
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

        <label className="flex items-center gap-2 text-gray-900 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Produto ativo (visível na loja)
        </label>

        {/* Modelo 3D */}
        <div>
          <label className="font-semibold block mb-2 text-gray-900 text-sm">
            Modelo 3D (.glb)
          </label>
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
                <p className="text-2xl">📦</p>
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
              className="text-xs text-red-600 hover:underline mt-2"
            >
              Remover modelo
            </button>
          )}
        </div>

        {/* Imagens */}
        <div>
          <label className="font-semibold block mb-2 text-gray-900 text-sm">
            Imagens (fallback)
          </label>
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
                <p className="text-2xl">🖼️</p>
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
        </div>

        {uploadError && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-xl">
            ⚠️ {uploadError}
          </p>
        )}

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="font-semibold text-gray-900 text-sm">
              Tamanhos fixos (opcional)
            </label>
            <button
              type="button"
              onClick={() => setSizes([...sizes, { label: "", extraCost: 0 }])}
              className="text-blue-600 text-sm font-semibold hover:underline"
            >
              + Adicionar
            </button>
          </div>
          {sizes.map((s, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                value={s.label}
                onChange={(e) =>
                  setSizes(
                    sizes.map((x, idx) =>
                      idx === i ? { ...x, label: e.target.value } : x
                    )
                  )
                }
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-gray-900"
              />
              <input
                type="number"
                step="0.01"
                value={s.extraCost}
                onChange={(e) =>
                  setSizes(
                    sizes.map((x, idx) =>
                      idx === i ? { ...x, extraCost: +e.target.value } : x
                    )
                  )
                }
                className="w-24 px-3 py-2 border border-gray-200 rounded-xl text-gray-900"
              />
              <button
                type="button"
                onClick={() => setSizes(sizes.filter((_, idx) => idx !== i))}
                className="text-red-500 px-2"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div>
          <label className="font-semibold block mb-2 text-gray-900 text-sm">
            Cores disponíveis
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {colors.map((c) => (
              <label
                key={c.id}
                className="flex items-center gap-2 text-sm text-gray-900 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={colorIds.includes(c.id)}
                  onChange={(e) =>
                    setColorIds(
                      e.target.checked
                        ? [...colorIds, c.id]
                        : colorIds.filter((cid) => cid !== c.id)
                    )
                  }
                />
                <span
                  className="w-4 h-4 rounded border border-gray-300"
                  style={{ background: c.hex }}
                />
                {c.name}
              </label>
            ))}
          </div>
        </div>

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
            Guardar alterações
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditProduct() {
  return (
    <Suspense fallback={<p className="text-center py-12">A carregar...</p>}>
      <EditProductContent />
    </Suspense>
  );
}