import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function load(file) {
  const source = fs.readFileSync(path.join(testRoot, "..", file), "utf8");
  const result = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const sandboxModule = { exports: {} };
  vm.runInNewContext(result.outputText, { module: sandboxModule, exports: sandboxModule.exports, require });
  return sandboxModule.exports;
}

const { cn } = load("src/lib/cn.ts");
const clases = (value) => value.split(/\s+/).filter(Boolean);

test("el className de quien usa el componente reemplaza padding y alto del base (filtros compactos)", () => {
  const base = "h-11 w-full ps-4 pe-4 py-2.5 text-sm text-gray-400";
  const compacto = "h-9 py-2 ps-3.5 pe-9";
  const r = clases(cn(base, compacto));
  assert.deepEqual(r, ["w-full", "text-sm", "text-gray-400", "h-9", "py-2", "ps-3.5", "pe-9"]);
});

test("el tamaño de letra no borra el color, y el último tamaño gana", () => {
  const r = clases(cn("text-sm text-gray-400", "text-xs"));
  assert.deepEqual(r, ["text-gray-400", "text-xs"]);
});

test("el ancho de un diálogo se cambia con el prefijo sm:", () => {
  assert.equal(cn("max-w-full sm:max-w-lg", "sm:max-w-2xl"), "max-w-full sm:max-w-2xl");
});

test("las sombras del tema se reemplazan entre sí", () => {
  assert.equal(cn("shadow-theme-xs", "shadow-none"), "shadow-none");
});
