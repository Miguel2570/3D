import Link from "next/link";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const cover = product.images?.[0] || "/placeholder.png";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 transition-all overflow-hidden flex flex-col"
    >
      <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
        <img
          src={cover}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <p className="text-xs uppercase tracking-wider text-gray-400 font-medium">
          {product.category?.name ?? "—"}
        </p>
        <h3 className="font-semibold text-gray-900 mt-1 line-clamp-1">
          {product.title}
        </h3>
        <div className="mt-auto pt-4 flex items-center justify-between">
          <span className="text-sm font-medium text-blue-600">
            Pedir orçamento →
          </span>
          {product.modelUrl && (
            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
              3D
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}