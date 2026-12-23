"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ColorPicker } from "@/components/ColorPicker";
import { Product3DViewer } from "@/components/Product3DViewer";
import { addToCart } from "@/lib/cart";
import type { Product, Color } from "@/types";

const BG_COLORS = [
  { name: "Cinza claro", hex: "#f3f4f6" },
  { name: "Cinza escuro", hex: "#374151" },
  { name: "Preto", hex: "#000000" },
  { name: "Azul suave", hex: "#dbeafe" },
  { name: "Verde suave", hex: "#dcfce7" },
  { name: "Rosa suave", hex: "#fce7f3" },
];

function ProductContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [color, setColor] = useState<Color | null>(null);
  const [height, setHeight] = useState<number>(13);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [bgColor, setBgColor] = useState(BG_COLORS[0].hex);
  const [added, setAdded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!slug) return;
    setProduct(null);
    setError(null);

    fetch(`/api/products/${slug}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok || !data || !data.id) {
          setError(data?.error || "Produto não encontrado");
          return;
        }
        setProduct(data);
        const half = (data.maxSizeCm ?? 26) / 2;
        setHeight(half);
      })
      .catch(() => setError("Erro ao carregar o produto"));
  }, [slug]);

  if (error)
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">😕</p>
        <p className="text-red-600 mb-6">{error}</p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          Voltar ao catálogo
        </Link>
      </div>
    );

  if (!product)
    return (
      <div className="text-center py-20 text-gray-500">A carregar...</div>
    );

  const maxCm = product.maxSizeCm ?? 26;
  const safeHeight = Math.min(maxCm, Math.max(1, height));
  const sizeX = safeHeight;
  const sizeY = safeHeight;
  const sizeZ = safeHeight;

  // 🔑 Escala visual do modelo 3D: proporcional à altura escolhida
  // Base: a 13cm o modelo fica com escala 1.0 (tamanho natural)
  // A 26cm fica 2x maior. A 6.5cm fica 0.5x.
  const visualScale = Math.min(1.5, safeHeight / (maxCm / 2));

  const maxVolume = maxCm ** 3;
  const volumeRatio = (sizeX * sizeY * sizeZ) / maxVolume;
  const canAdd = !!color;

  const estimatedTimeH = product.printTimeH
    ? product.printTimeH * volumeRatio
    : null;

  const handleAdd = () => {
    if (!color) return;
    addToCart({
      productId: product.id,
      title: product.title,
      image: product.images?.[0],
      colorId: color.id,
      colorName: color.name,
      colorHex: color.hex,
      sizeXcm: sizeX,
      sizeYcm: sizeY,
      sizeZcm: sizeZ,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div>
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition"
      >
        ← Voltar ao catálogo
      </Link>

      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div className="md:sticky md:top-24">
          {product.modelUrl ? (
            <>
              <Product3DViewer
                modelUrl={product.modelUrl}
                poster={product.modelPoster}
                selectedColor={color}
                materialName="body"
                backgroundColor={bgColor}
                scale={visualScale}
              />
              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2 font-medium">
                  Cor de fundo
                </p>
                <div className="flex flex-wrap gap-2">
                  {BG_COLORS.map((bg) => (
                    <button
                      key={bg.hex}
                      type="button"
                      onClick={() => setBgColor(bg.hex)}
                      title={bg.name}
                      className={`w-8 h-8 rounded-full border-2 transition ${
                        bgColor === bg.hex
                          ? "border-blue-600 scale-110"
                          : "border-gray-300 hover:scale-105"
                      }`}
                      style={{ backgroundColor: bg.hex }}
                    />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="aspect-square bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <img
                src={product.images?.[imgIdx] || "/placeholder.png"}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          {!product.modelUrl && (product.images?.length ?? 0) > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto">
              {product.images?.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`w-16 h-16 rounded-lg border-2 overflow-hidden ${
                    i === imgIdx ? "border-blue-600" : "border-gray-200"
                  }`}
                >
                  <img src={img} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-gray-400 font-medium">
            {product.category?.name ?? "—"}
          </p>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            {product.title}
          </h1>
          <p className="text-gray-600 mt-4 leading-relaxed">
            {product.description}
          </p>

          {estimatedTimeH !== null && (
            <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
              <span>⏱️</span>
              <span>
                Tempo estimado:{" "}
                {estimatedTimeH < 1
                  ? `${Math.max(1, Math.round(estimatedTimeH * 60))} min`
                  : `${estimatedTimeH.toFixed(1)}h`}
              </span>
            </div>
          )}

          <div className="mt-8 space-y-6">
            <div>
              <label className="font-semibold block mb-2 text-gray-900 text-sm">
                Cor do filamento
              </label>
              <ColorPicker
                colors={product.colors}
                value={color}
                onChange={setColor}
              />
              {color && (
                <p className="text-xs text-gray-500 mt-2">
                  {color.name} · {color.material} · <code>{color.hex}</code>
                </p>
              )}
            </div>

            {/* Altura com auto-ajuste */}
            <div>
              <label className="font-semibold block mb-2 text-gray-900 text-sm">
                Altura
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1}
                  max={maxCm}
                  step={1}
                  value={safeHeight}
                  onChange={(e) => setHeight(+e.target.value)}
                  className="flex-1 accent-blue-600"
                />
                <div className="flex items-center">
                  <input
                    type="number"
                    min={1}
                    max={maxCm}
                    step="0.5"
                    value={safeHeight}
                    onChange={(e) =>
                      setHeight(
                        Math.min(
                          maxCm,
                          Math.max(1, Number(e.target.value) || 1)
                        )
                      )
                    }
                    className="w-20 px-2 py-1.5 border border-gray-200 rounded-l-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="px-2 py-1.5 bg-gray-100 border border-l-0 border-gray-200 rounded-r-xl text-sm text-gray-500">
                    cm
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Máx. {maxCm} cm · Dimensões:{" "}
                <b>
                  {sizeX} × {sizeY} × {sizeZ} cm
                </b>
              </p>
            </div>

            <div>
              <label className="font-semibold block mb-2 text-gray-900 text-sm">
                Quantidade
              </label>
              <div className="inline-flex items-center gap-3 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-9 h-9 rounded-md bg-white hover:bg-gray-50 text-gray-900 font-bold shadow-sm"
                >
                  −
                </button>
                <span className="w-10 text-center font-semibold text-gray-900">
                  {qty}
                </span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-9 h-9 rounded-md bg-white hover:bg-gray-50 text-gray-900 font-bold shadow-sm"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-900">
            <p className="font-semibold mb-1">💬 Como funciona</p>
            <p>
              Adicione os produtos ao carrinho e envie o pedido de orçamento.
              Entramos em contacto por email com o valor final e prazo de
              entrega.
            </p>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleAdd}
              disabled={!canAdd}
              className="flex-1 py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {canAdd ? "🛒 Adicionar ao carrinho" : "Escolha uma cor"}
            </button>
            <button
              onClick={() => {
                handleAdd();
                setTimeout(() => {
                  window.dispatchEvent(new Event("open-cart"));
                }, 100);
              }}
              disabled={!canAdd}
              className="px-5 py-3.5 rounded-xl border border-blue-600 text-blue-600 font-semibold hover:bg-blue-50 transition disabled:border-gray-300 disabled:text-gray-300 disabled:cursor-not-allowed"
            >
              Comprar agora
            </button>
          </div>

          {added && (
            <p className="mt-3 text-sm text-green-700 bg-green-50 border border-green-100 p-3 rounded-xl">
              ✅ Adicionado ao carrinho!{" "}
              <Link href="/cart" className="underline font-medium">
                Ver carrinho
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={<p className="text-center py-12">A carregar...</p>}>
      <ProductContent />
    </Suspense>
  );
}