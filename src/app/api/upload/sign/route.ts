import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { fileName, contentType } = await req.json();

    if (!fileName) {
      return NextResponse.json(
        { error: "Ficheiro em falta" },
        { status: 400 }
      );
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${Date.now()}-${safeName}`;

    // 🔑 Nome exato do bucket (minúsculas, com espaço)
    const { data, error } = await supabase.storage
      .from("ficheiros glb")
      .createSignedUploadUrl(path);

    if (error || !data) {
      console.error("[sign] erro:", error);
      return NextResponse.json(
        { error: error?.message || "Erro ao gerar URL" },
        { status: 500 }
      );
    }

    // ⚠️ Espaço codificado como %20 no URL público
    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/ficheiros%20glb/${path}`;

    return NextResponse.json({
      uploadUrl: data.signedUrl,
      token: data.token,
      publicUrl,
    });
  } catch (e) {
    console.error("[sign] catch:", e);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}