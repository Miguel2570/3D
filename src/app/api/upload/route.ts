import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Ficheiro em falta" }, { status: 400 });
    }

    const nameLower = file.name.toLowerCase();
    const isGlb = nameLower.endsWith(".glb") || nameLower.endsWith(".gltf");
    const isImage = file.type.startsWith("image/");

    if (!isGlb && !isImage) {
      return NextResponse.json(
        { error: "Tipo inválido. Aceita .glb, .gltf ou imagem." },
        { status: 400 }
      );
    }

    const dir = path.join(process.cwd(), "uploads");
    await mkdir(dir, { recursive: true });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const finalName = `${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await writeFile(path.join(dir, finalName), buffer);

    return NextResponse.json({ url: `/api/files/${finalName}` });
  } catch (err) {
    console.error("[/api/upload] erro:", err);
    return NextResponse.json(
      {
        error: "Erro ao processar upload",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}