"use server";
import type { PaginatedResult } from "@/src/lib/pagination";

import { apiFetch, ApiError } from "@/src/lib/api";
import type {
  FiltroInmuebles,
  InmuebleFiltroOption,
  InmuebleInteresadoRankeado,
  InmuebleRow,
  ListaInmueblesResultado,
} from "./types";

function toSearch(params?: FiltroInmuebles) {
  const search = new URLSearchParams();
  search.set("page", String(params?.page ?? 1));
  search.set("pageSize", String(params?.pageSize ?? 20));
  if (params?.q) search.set("q", params.q);
  if (params?.tipo) search.set("tipo", params.tipo);
  if (params?.operacion) search.set("operacion", params.operacion);
  if (params?.estadoInmueble) search.set("estadoInmueble", params.estadoInmueble);
  if (params?.zona) search.set("zona", params.zona);
  return search.toString();
}

export async function getInmuebles(params?: FiltroInmuebles) {
  return apiFetch<ListaInmueblesResultado>(`/inmuebles?${toSearch(params)}`);
}

export async function getInmueble(id: string) {
  return apiFetch<InmuebleRow>(`/inmuebles/${id}`);
}

/** Leads interesados ordenados de más a menos probabilidad de adquisición. */
export async function getInmuebleInteresados(id: string, page = 1) {
  return apiFetch<PaginatedResult<InmuebleInteresadoRankeado>>(`/inmuebles/${id}/interesados?page=${page}&pageSize=10`);
}

/** Lista liviana para selects de visitas / pipeline.
 * Si el módulo CRM no está habilitado (403), devuelve [] para degradar a texto libre. */
export async function getInmueblesFiltro(): Promise<InmuebleFiltroOption[]> {
  try {
    return await apiFetch<InmuebleFiltroOption[]>("/inmuebles/filtro");
  } catch (error) {
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
      return [];
    }
    throw error;
  }
}

/** Plantilla .xlsx para importar inmuebles; el backend la devuelve en base64. */
export async function getPlantillaImportacionInmuebles() {
  return apiFetch<{ nombreArchivo: string; mimeType: string; base64: string }>(
    "/inmuebles/importacion/plantilla",
  );
}
