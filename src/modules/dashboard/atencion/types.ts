import type { PaginatedResult } from "@/src/lib/pagination";

export type EstadoAtencion = "RESPONDIDO" | "SIN_RESPUESTA" | "SIN_DATO";
export type ViaRespuesta = "CRM" | "CELULAR";

export interface FiltroAtencion {
  desde?: string;
  hasta?: string;
  asesor?: string;
  campanaId?: string;
  origen?: string;
  estado?: EstadoAtencion;
  page?: number;
  pageSize?: number;
}

export interface FilaAtencion {
  leadId: string;
  nombre: string | null;
  telefono: string | null;
  origen: string;
  campana: string | null;
  conversacionId: string | null;
  ingreso: string;
  asignadoEn: string | null;
  primeraRespuestaEn: string | null;
  estado: EstadoAtencion;
  via: ViaRespuesta | null;
  responsable: { id: string; nombre: string } | null;
  minutosDesdeIngreso: number | null;
  minutosRespuesta: number | null;
}

export interface MetricasAtencion {
  leads: number;
  respondidos: number;
  sinRespuesta: number;
  sinDato: number;
  porCrm: number;
  porCelular: number;
  medianaMinutosRespuesta: number | null;
  medianaMinutosDesdeIngreso: number | null;
  tasaEn15Min: number | null;
  tasaEn1Hora: number | null;
}

export interface MetricasAsesor extends MetricasAtencion {
  usuarioId: string | null;
  nombre: string;
}

export interface AtencionRespuesta {
  desde: string;
  hasta: string;
  resumen: MetricasAtencion;
  porAsesor: MetricasAsesor[];
  leads: PaginatedResult<FilaAtencion>;
}
