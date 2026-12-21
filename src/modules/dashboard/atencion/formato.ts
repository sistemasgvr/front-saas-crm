/** "8 min", "1 h 5 min", "2 d 3 h"; minutos con un decimal de precisión. */
export function formatearDuracion(minutos: number | null | undefined): string {
  if (minutos === null || minutos === undefined || !Number.isFinite(minutos)) return "—";
  if (minutos <= 0) return "0 min";
  if (minutos < 1) return "< 1 min";
  const total = Math.round(minutos);
  if (total < 60) return `${total} min`;
  const horas = Math.floor(total / 60);
  if (horas < 24) {
    const resto = total % 60;
    return resto ? `${horas} h ${resto} min` : `${horas} h`;
  }
  const dias = Math.floor(horas / 24);
  const restoHoras = horas % 24;
  return restoHoras ? `${dias} d ${restoHoras} h` : `${dias} d`;
}

export function formatearTasa(tasa: number | null | undefined): string {
  if (tasa === null || tasa === undefined) return "—";
  return `${Math.round(tasa * 100)}%`;
}

const FECHA_HORA = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  day: "2-digit",
  month: "2-digit",
  year: "2-digit",
  hour: "numeric",
  minute: "2-digit",
});

export function formatearFechaHora(iso: string | null | undefined): string {
  return iso ? FECHA_HORA.format(new Date(iso)) : "—";
}

/** "2026-11-19" → "19/11/2026". */
export function formatearDia(yyyyMmDd: string): string {
  const [a, m, d] = yyyyMmDd.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

/** Semáforo de atención: bien, regular o mal. */
export type NivelAtencion = "bien" | "regular" | "mal";

/** Mediana de primera respuesta: hasta 15 min bien, hasta 1 h regular, más es mal. */
export function nivelMediana(minutos: number | null | undefined): NivelAtencion | null {
  if (minutos === null || minutos === undefined) return null;
  if (minutos <= 15) return "bien";
  if (minutos <= 60) return "regular";
  return "mal";
}

/** Porcentaje (0 a 1) de respondidos a tiempo: desde 80% bien, desde 50% regular. */
export function nivelTasa(tasa: number | null | undefined): NivelAtencion | null {
  if (tasa === null || tasa === undefined) return null;
  if (tasa >= 0.8) return "bien";
  if (tasa >= 0.5) return "regular";
  return "mal";
}

/** Colores de TailAdmin (success, warning, error) para los gráficos. */
export const COLOR_NIVEL: Record<NivelAtencion, string> = {
  bien: "#12b76a",
  regular: "#f79009",
  mal: "#f04438",
};

export const BADGE_NIVEL: Record<NivelAtencion, "success" | "warning" | "error"> = {
  bien: "success",
  regular: "warning",
  mal: "error",
};
