import { test } from "node:test";
import assert from "node:assert/strict";
import { formatearDia, formatearDuracion, formatearTasa } from "../src/modules/dashboard/atencion/formato.ts";

test("duración legible", () => {
  assert.equal(formatearDuracion(null), "—");
  assert.equal(formatearDuracion(0), "0 min");
  assert.equal(formatearDuracion(0.4), "< 1 min");
  assert.equal(formatearDuracion(21.1), "21 min");
  assert.equal(formatearDuracion(60), "1 h");
  assert.equal(formatearDuracion(65), "1 h 5 min");
  assert.equal(formatearDuracion(2785.1), "1 d 22 h");
  assert.equal(formatearDuracion(2880), "2 d");
});

test("tasa y día", () => {
  assert.equal(formatearTasa(0.43), "43%");
  assert.equal(formatearTasa(null), "—");
  assert.equal(formatearDia("2026-11-19"), "19/11/2026");
  assert.equal(formatearDia("2026-11-19T09:30"), "19/11/2026");
});
