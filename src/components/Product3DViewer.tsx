"use client";
import { useEffect, useRef } from "react";
import type { Color } from "@/types";

type ModelViewerElement = HTMLElement & {
  model?: {
    materials: Array<{
      name?: string;
      pbrMetallicRoughness: {
        setBaseColorFactor: (rgba: [number, number, number, number]) => void;
      };
    }>;
  };
  loaded?: boolean;
};

type Props = {
  modelUrl: string;
  poster?: string | null;
  selectedColor: Color | null;
  materialName?: string;
  backgroundColor?: string;
  scale?: number;
};

export function Product3DViewer({
  modelUrl,
  poster,
  selectedColor,
  materialName = "body",
  backgroundColor = "#f3f4f6",
  scale = 1,
}: Props) {
  const viewerRef = useRef<ModelViewerElement | null>(null);

  useEffect(() => {
    import("@google/model-viewer");
  }, []);

  // 🎨 Aplica cor ao material quando carrega ou a cor muda
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !selectedColor) return;

    const apply = () => {
      try {
        const model = viewer.model;
        if (!model || !model.materials?.length) return;

        const mat =
          model.materials.find(
            (m) => m.name?.toLowerCase() === materialName.toLowerCase()
          ) || model.materials[0];

        if (mat?.pbrMetallicRoughness && selectedColor) {
          const h = selectedColor.hex.replace("#", "");
          const r = parseInt(h.slice(0, 2), 16) / 255;
          const g = parseInt(h.slice(2, 4), 16) / 255;
          const b = parseInt(h.slice(4, 6), 16) / 255;
          mat.pbrMetallicRoughness.setBaseColorFactor([r, g, b, 1]);
        }
      } catch {
        // silencioso
      }
    };

    if (viewer.loaded) {
      apply();
    } else {
      const onLoad = () => apply();
      viewer.addEventListener("load", onLoad);
      return () => viewer.removeEventListener("load", onLoad);
    }
  }, [selectedColor, materialName]);

  // 📏 Escala via CSS transform — nunca toca no model-viewer
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    try {
      viewer.style.transform = `scale(${scale})`;
      viewer.style.transformOrigin = "center center";
      viewer.style.transition = "transform 0.2s ease-out";
    } catch {
      // silencioso
    }
  }, [scale]);

  return (
    <div
      className="aspect-square rounded-2xl shadow overflow-hidden"
      style={{ backgroundColor }}
    >
      <model-viewer
        ref={viewerRef as unknown as React.Ref<HTMLElement>}
        src={modelUrl}
        poster={poster || undefined}
        camera-controls
        auto-rotate
        auto-rotate-delay="2000"
        shadow-intensity="1.5"
        shadow-softness="0.8"
        exposure="1.1"
        environment-image="neutral"
        tone-mapping="aces"
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "transparent",
        }}
        alt="Modelo 3D do produto"
      />
    </div>
  );
}