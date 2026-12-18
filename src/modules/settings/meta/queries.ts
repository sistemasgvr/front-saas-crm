"use server";
import { apiFetchCollection } from "@/src/lib/api-collection";
import type { PaginatedResult } from "@/src/lib/pagination";

import { apiFetch, ApiError } from "@/src/lib/api";
import type {
  CampanaResumen,
  ListaMetaCuentasResultado,
  ListaMetaPaginasResultado,
  MetaConnection,
  MetaCuentaPublicitariaPerfil,
  MetaFormulario,
  MetaOption,
  MetaPaginaPerfil,
  SaludPermisosMeta,
} from "./types";

export async function getMetaConnection() {
  return apiFetch<MetaConnection>("/meta/connections/current");
}

export type ResultadoPermisos = { ok: true; data: SaludPermisosMeta } | { ok: false; message: string };

/** Devuelve un resultado envuelto en vez de lanzar: un Server Action llamado
 * directo desde queryFn (sin <form>) que lanza por una falla real de Graph (no
 * de auth) no propaga correctamente el error al estado isError de useQuery en
 * esta versión de Next.js — se evita por completo capturando acá. */
export async function getMetaPermissions(): Promise<ResultadoPermisos> {
  try {
    const data = await apiFetch<SaludPermisosMeta>("/meta/connections/permissions");
    return { ok: true, data };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "No se pudieron verificar los permisos",
    };
  }
}

export async function getMetaPagesVinculadas(page: number, pageSize = 20) {
  return apiFetch<ListaMetaPaginasResultado>(`/meta/pages?page=${page}&pageSize=${pageSize}`);
}

export async function getMetaPagesAvailable() {
  const data = await apiFetchCollection<MetaOption>("/meta/pages/available");
  return Array.isArray(data) ? data : [];
}

export async function getMetaPageProfile(id: string) {
  return apiFetch<MetaPaginaPerfil>(`/meta/pages/${id}`);
}

export async function getMetaAdAccountsVinculadas(page: number, pageSize = 20) {
  return apiFetch<ListaMetaCuentasResultado>(`/meta/ad-accounts?page=${page}&pageSize=${pageSize}`);
}

export async function getMetaAdAccountsAvailable() {
  const data = await apiFetchCollection<MetaOption>("/meta/ad-accounts/available");
  return Array.isArray(data) ? data : [];
}

export async function getMetaAdAccountProfile(id: string) {
  return apiFetch<MetaCuentaPublicitariaPerfil>(`/meta/ad-accounts/${id}`);
}

export async function getMetaPageForms(pageId: string, page = 1) {
  const data = await apiFetch<PaginatedResult<MetaFormulario>>(`/meta/pages/${pageId}/forms?page=${page}&pageSize=20`);
  return data;
}

/** Totales reales en Meta por formId (POST Graph; usado al cargar y tras reimportar).
 * timeoutMs alto: golpea Graph API por cada formulario, puede tardar más que
 * el default de apiFetch. */
export async function getMetaPageFormMetaCounts(pageId: string) {
  return apiFetch<Record<string, number>>(`/meta/pages/${pageId}/forms/meta-counts`, {
    method: "POST",
    timeoutMs: 90_000,
  });
}

export async function getMetaLeadSources() {
  return apiFetch<Record<'paginas' | 'campanas' | 'formularios', { id: string; importarLeadsAutomaticamente: boolean }[]>>("/meta/lead-sources");
}

export async function getMetaAdAccountCampaigns(id: string, page: number) {
  return apiFetch<PaginatedResult<CampanaResumen>>(`/meta/ad-accounts/${id}/campaigns?page=${page}&pageSize=10`);
}
