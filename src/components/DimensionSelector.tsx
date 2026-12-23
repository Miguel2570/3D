"use client";

export type Dimensions = { x: number; y: number; z: number };

export function DimensionSelector({
  max,
  value,
  onChange,
}: {
  max: number;
  value: Dimensions;
  onChange: (d: Dimensions) => void;
}) {
  const set = (axis: keyof Dimensions, raw: string) => {
    const n = Number(raw);
    const clamped = isNaN(n) ? 1 : Math.min(max, Math.max(1, n));
    onChange({ ...value, [axis]: clamped });
  };

  const fields: { key: keyof Dimensions; label: string }[] = [
    { key: "x", label: "Largura (X)" },
    { key: "y", label: "Profundidade (Y)" },
    { key: "z", label: "Altura (Z)" },
  ];

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="text-xs text-gray-500 block mb-1">{f.label}</label>
            <div className="flex items-center">
              <input
                type="number"
                min={1}
                max={max}
                step="0.5"
                value={value[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
                className="w-full px-2 py-1.5 border border-gray-300 rounded-l-lg text-sm"
              />
              <span className="px-2 py-1.5 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-sm text-gray-500">
                cm
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400">
        Máximo por eixo: {max}×{max}×{max} cm
      </p>
    </div>
  );
}