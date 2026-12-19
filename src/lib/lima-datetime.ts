/**
 * America/Lima es UTC-5 fijo (sin DST). Usar para inputs datetime-local del CRM.
 */

const OFFSET_LIMA = "-05:00";

const FORMATTER_LIMA_PARTS = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Convierte valor de input datetime-local (sin zona) a ISO UTC, como hora de Lima. */
export function datetimeLocalAISO(valor: string): string {
  if (!valor) return valor;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(valor)) {
    const d = new Date(valor);
    return Number.isNaN(d.getTime()) ? valor : d.toISOString();
  }
  const m = valor.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?/);
  if (!m) {
    const d = new Date(valor);
    return Number.isNaN(d.getTime()) ? valor : d.toISOString();
  }
  const sec = m[3] ?? "00";
  const d = new Date(`${m[1]}T${m[2]}:${sec}.000${OFFSET_LIMA}`);
  return Number.isNaN(d.getTime()) ? valor : d.toISOString();
}

/** ISO → valor para input datetime-local en calendario Lima. */
export function isoADatetimeLocalLima(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = FORMATTER_LIMA_PARTS.formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  let hour = get("hour");
  if (hour === "24") hour = "00";
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

const DIA_MS = 86_400_000;
const OFFSET_LIMA_MS = 5 * 3_600_000;
const HORA_LIMA = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  hour: "numeric",
  minute: "2-digit",
});
const DIA_SEMANA_LIMA = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  weekday: "long",
});
const FECHA_LIMA = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

/** Día calendario de Lima (UTC-5 fijo) como número entero. */
function diaLima(fecha: Date) {
  return Math.floor((fecha.getTime() - OFFSET_LIMA_MS) / DIA_MS);
}

/**
 * Fecha estilo WhatsApp, en calendario de Lima: hoy → hora ("8:46 a. m."),
 * ayer → "Ayer", últimos 7 días → nombre del día ("miércoles"), antes → fecha
 * ("9/12/2026").
 */
export function fechaRelativaLima(iso: string | null, ahora = new Date()) {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  const dias = diaLima(ahora) - diaLima(fecha);
  if (dias <= 0) return HORA_LIMA.format(fecha);
  if (dias === 1) return "Ayer";
  if (dias < 7) return DIA_SEMANA_LIMA.format(fecha);
  return FECHA_LIMA.format(fecha);
}

/** Clave del día calendario de Lima, para agrupar mensajes por día. */
export function claveDiaLima(iso: string): number | null {
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime()) ? null : diaLima(fecha);
}

/**
 * Separador de día dentro del chat, como WhatsApp: "Hoy", "Ayer", nombre del
 * día en la última semana ("Miércoles") y, antes, la fecha ("9/12/2026").
 */
export function etiquetaDiaLima(iso: string, ahora = new Date()) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  const dias = diaLima(ahora) - diaLima(fecha);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias < 7) {
    const dia = DIA_SEMANA_LIMA.format(fecha);
    return dia.charAt(0).toUpperCase() + dia.slice(1);
  }
  return FECHA_LIMA.format(fecha);
}
