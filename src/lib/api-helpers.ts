import { NextResponse } from "next/server";
import { ZodError } from "zod";

export const ok = <T,>(data: T, status = 200) =>
  NextResponse.json(data, { status });

export const err = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });

export function handleError(e: unknown) {
  if (e instanceof ZodError)
    return NextResponse.json(
      { error: "Validação falhou", issues: e.issues },
      { status: 422 }
    );
  console.error(e);
  return err("Erro interno do servidor", 500);
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const makeRef = () =>
  "RES-" +
  Date.now().toString(36).toUpperCase() +
  Math.random().toString(36).slice(2, 6).toUpperCase();