import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Mapeamento tipo → bucket
const BUCKETS: Record<string, string> = {
  model: "ficheiros glb",
  image: "imagens",
};

export async function POST(req: NextRequest) {
  try {
    const { fileName, contentType, kind } = await req.json();

    if (!fileName) {
      return NextResponse.json(
        { error: "Ficheiro em falta" },
        { status: 400 }
      );
    }

    // kind = "model" ou "image"; default "model"
    const bucketKey = kind === "image" ? "image" : "model";
    const bucket = BUCKETS[bucketKey];

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${Date.now()}-${safeName}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path);

    if (error || !data) {
      console.error("[sign] erro:", error);
      return NextResponse.json(
        { error: error?.message || "Erro ao gerar URL" },
        { status: 500 }
      );
    }

    // Espaços no nome do bucket têm de ser %20
    const encodedBucket = bucket.replace(/ /g, "%20");
    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${encodedBucket}/${path}`;

    return NextResponse.json({
      uploadUrl: data.signedUrl,
      token: data.token,
      publicUrl,
      contentType: contentType || "application/octet-stream",
    });
  } catch (e) {
    console.error("[sign] catch:", e);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}