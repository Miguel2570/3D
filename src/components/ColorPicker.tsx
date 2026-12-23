"use client";
import type { Color } from "@/types";

export function ColorPicker({
  colors,
  value,
  onChange,
}: {
  colors: Color[];
  value: Color | null;
  onChange: (c: Color) => void;
}) {
  const list = colors ?? [];

  return (
    <div className="flex flex-wrap gap-2">
      {list.map((c) => {
        const disabled = !c.inStock;
        const selected = value?.id === c.id;
        return (
          <button
            key={c.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(c)}
            title={disabled ? "Esgotado" : `${c.name} (${c.material})`}
            className={`w-10 h-10 rounded-full border-2 transition
              ${selected ? "border-blue-600 scale-110" : "border-gray-300"}
              ${disabled ? "opacity-30 cursor-not-allowed" : "hover:scale-105"}`}
            style={{ backgroundColor: c.hex }}
          />
        );
      })}
    </div>
  );
}