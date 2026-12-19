"use server";

import { apiFetch } from "@/src/lib/api";
import type { AtencionRespuesta, FiltroAtencion } from "./types";

function params(filtro: FiltroAtencion) {
  const p = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtro)) {
    if (valor !== undefined && valor !== "") p.set(clave, String(valor));
  }
  return p.toString();
}

export async function getAtencion(filtro: FiltroAtencion) {
  return apiFetch<AtencionRespuesta>(`/dashboard/atencion?${params(filtro)}`);
}

/** Libro .xlsx; el backend lo devuelve en base64. */
export async function getAtencionXlsx(filtro: Omit<FiltroAtencion, "page" | "pageSize">) {
  return apiFetch<{ nombreArchivo: string; mimeType: string; base64: string }>(`/dashboard/atencion/exportar?${params(filtro)}`);
}
