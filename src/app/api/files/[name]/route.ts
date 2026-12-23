import { NextRequest } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

const TYPES: Record<string, string> = {
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    // Segurança: impedir path traversal
    if (name.includes("..") || name.includes("/") || name.includes("\\"))
      return new Response("Not found", { status: 404 });

    const filePath = path.join(process.cwd(), "uploads", name);
    const data = await readFile(filePath);
    const ext = path.extname(name).toLowerCase();

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}