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
