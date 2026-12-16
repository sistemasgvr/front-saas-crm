"use server";
import { apiFetchCollection } from "@/src/lib/api-collection";

import { apiFetch } from "@/src/lib/api";
import type {
  BitacoraResultado,
  FiltroBitacora,
  FiltroAdminOrganizaciones,
  ListaOrganizacionesResultado,
  GrupoMatriz,
  OrganizacionAdmin,
} from "../types";

function toSearch(params?: FiltroAdminOrganizaciones) {
  const search = new URLSearchParams();
  search.set("page", String(params?.page ?? 1));
  search.set("pageSize", String(params?.pageSize ?? 20));
  if (params?.q) search.set("q", params.q);
  if (params?.estado !== undefined) search.set("estado", String(params.estado));
  return search.toString();
}

export async function getAdminOrganizations(
  params?: FiltroAdminOrganizaciones,
) {
  return apiFetch<ListaOrganizacionesResultado>(
    `/admin/organizations?${toSearch(params)}`,
  );
}

export async function getAdminOrganization(id: string) {
  return apiFetch<OrganizacionAdmin>(`/admin/organizations/${id}`);
}

export async function getAdminOrganizationBitacora(id: string, filtro: FiltroBitacora) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(filtro)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  return apiFetch<BitacoraResultado>(`/admin/organizations/${id}/bitacora?${search.toString()}`);
}

export async function getAdminOrganizationModules(id: string) {
  return apiFetchCollection<GrupoMatriz>(`/admin/organizations/${id}/modules`);
}
