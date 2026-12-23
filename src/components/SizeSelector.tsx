"use client";
import type { Size } from "@/types";

export function SizeSelector({
  sizes,
  value,
  onChange,
}: {
  sizes: Size[];
  value: Size | null;
  onChange: (s: Size) => void;
}) {
  const list = sizes ?? [];
  if (!list.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {list.map((s) => {
        const selected = value?.id === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s)}
            className={`px-4 py-2 rounded-lg border text-sm
              ${
                selected
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 hover:border-blue-400"
              }`}
          >
            {s.label} {s.extraCost > 0 && `(+€${s.extraCost.toFixed(2)})`}
          </button>
        );
      })}
    </div>
  );
}