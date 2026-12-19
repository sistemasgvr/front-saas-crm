import { test } from "node:test";
import assert from "node:assert/strict";
import { claveDiaLima, etiquetaDiaLima, fechaRelativaLima } from "../src/lib/lima-datetime.ts";

// Viernes 18/12/2026 10:00 en Lima.
const ahora = new Date("2026-12-18T10:00:00-05:00");
const f = (lima) => fechaRelativaLima(new Date(`${lima}-05:00`).toISOString(), ahora);

test("hoy muestra la hora de Lima", () => {
  assert.match(f("2026-12-18T08:46:00"), /^8:46\sa\.\s?m\.$/);
  assert.match(f("2026-12-18T00:05:00"), /^12:05\sa\.\s?m\.$/);
});

test("ayer y los últimos días usan el calendario de Lima, no el UTC", () => {
  // 23:30 del 17 en Lima ya es día 18 en UTC: sigue siendo "Ayer".
  assert.equal(f("2026-12-17T23:30:00"), "Ayer");
  assert.equal(f("2026-12-17T00:00:00"), "Ayer");
  assert.equal(f("2026-12-16T12:00:00"), "miércoles");
  assert.equal(f("2026-12-12T12:00:00"), "sábado");
});

test("desde hace 7 días muestra la fecha completa", () => {
  assert.equal(f("2026-12-11T12:00:00"), "11/12/2026");
  assert.equal(f("2026-09-01T12:00:00"), "1/9/2026");
});

test("vacío o inválido no muestra nada", () => {
  assert.equal(fechaRelativaLima(null, ahora), "");
  assert.equal(fechaRelativaLima("no-fecha", ahora), "");
});

test("separador de día del chat: Hoy, Ayer, día de la semana y fecha", () => {
  const s = (lima) => etiquetaDiaLima(new Date(`${lima}-05:00`).toISOString(), ahora);
  assert.equal(s("2026-12-18T00:05:00"), "Hoy");
  assert.equal(s("2026-12-17T23:30:00"), "Ayer");
  assert.equal(s("2026-12-16T12:00:00"), "Miércoles");
  assert.equal(s("2026-12-12T12:00:00"), "Sábado");
  assert.equal(s("2026-12-11T12:00:00"), "11/12/2026");
  assert.equal(etiquetaDiaLima("no-fecha", ahora), "");
});

test("clave de día agrupa por calendario de Lima", () => {
  const k = (lima) => claveDiaLima(new Date(`${lima}-05:00`).toISOString());
  assert.equal(k("2026-12-17T23:30:00"), k("2026-12-17T00:00:00"));
  assert.notEqual(k("2026-12-17T23:59:00"), k("2026-12-18T00:00:00"));
});
