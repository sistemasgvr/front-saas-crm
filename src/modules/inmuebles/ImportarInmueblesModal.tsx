"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import FileInput from "@/src/components/form/input/FileInput";
import Label from "@/src/components/form/Label";
import Button from "@/src/components/ui/button/Button";
import { Icon } from "@/src/components/ui/Icon";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";
import Pagination from "@/src/components/ui/Pagination";
import { useClientPagination } from "@/src/components/ui/use-client-pagination";
import { cn } from "@/src/lib/cn";
import { queryKeys } from "@/src/lib/query/keys";
import { getPlantillaImportacionInmuebles } from "./queries";
import type {
  ResultadoImportacionInmuebles,
  ResumenImportacionInmuebles,
} from "./types";

const MAX_BYTES = 2 * 1024 * 1024;

function plural(n: number, uno: string, varios: string) {
  return `${n} ${n === 1 ? uno : varios}`;
}

function tamano(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function enviar<T>(archivo: File, previsualizar: boolean): Promise<T> {
  const body = new FormData();
  body.set("archivo", archivo);
  const response = await fetch(
    `/api/inmuebles/importacion${previsualizar ? "?paso=previsualizar" : ""}`,
    { method: "POST", body, signal: AbortSignal.timeout(90_000) },
  ).catch(() => {
    throw new Error("No se pudo conectar con el servidor. Intenta de nuevo.");
  });
  const json = (await response.json().catch(() => null)) as
    (T & { message?: string }) | null;
  if (!response.ok || !json) {
    throw new Error(json?.message ?? "No se pudo procesar el archivo.");
  }
  return json;
}

type Pestana = "NUEVO" | "YA_EXISTE" | "ERROR";

interface FilaRevision {
  fila: number;
  codigo: string | null;
  titulo: string | null;
  errores: { columna: string; mensaje: string }[];
}

const PESTANAS: {
  valor: Pestana;
  etiqueta: string;
  activa: string;
}[] = [
  {
    valor: "NUEVO",
    etiqueta: "Se crearán",
    activa:
      "border-green-300 bg-green-50 text-green-700 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-400",
  },
  {
    valor: "YA_EXISTE",
    etiqueta: "Ya existen",
    activa:
      "border-gray-400 bg-gray-100 text-gray-800 dark:border-gray-500 dark:bg-white/5 dark:text-gray-200",
  },
  {
    valor: "ERROR",
    etiqueta: "Con errores",
    activa:
      "border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400",
  },
];

/**
 * Vista previa: los contadores son pestañas y debajo va una sola lista, de
 * alto fijo y paginada, así 1000 filas no estiran el modal.
 */
function RevisionImportacion({
  resumen,
}: {
  resumen: ResumenImportacionInmuebles;
}) {
  const totales: Record<Pestana, number> = {
    NUEVO: resumen.validas,
    YA_EXISTE: resumen.yaExisten,
    ERROR: resumen.conErrores,
  };
  const [pestana, setPestana] = useState<Pestana>(
    resumen.conErrores > 0
      ? "ERROR"
      : resumen.validas > 0
        ? "NUEVO"
        : "YA_EXISTE",
  );
  const filas: FilaRevision[] =
    pestana === "NUEVO"
      ? resumen.aCrear.map((f) => ({ ...f, errores: [] }))
      : resumen.observadas.filter((f) => f.estado === pestana);
  const pagina = useClientPagination(filas, 20, pestana);

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Resultado de la revisión"
        className="grid grid-cols-3 gap-2"
      >
        {PESTANAS.map((p) => {
          const seleccionada = p.valor === pestana;
          return (
            <button
              key={p.valor}
              type="button"
              role="tab"
              aria-selected={seleccionada}
              disabled={totales[p.valor] === 0}
              onClick={() => setPestana(p.valor)}
              className={cn(
                "rounded-lg border px-3 py-2 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                seleccionada
                  ? p.activa
                  : "border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-white/3",
              )}
            >
              <span className="block text-lg leading-6 font-semibold tabular-nums">
                {totales[p.valor]}
              </span>
              <span className="block text-xs">{p.etiqueta}</span>
            </button>
          );
        })}
      </div>

      <ul
        role="tabpanel"
        className="thin-scrollbar h-64 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200 dark:divide-gray-800 dark:border-gray-800"
      >
        {pagina.items.map((f) => (
          <li key={f.fila} className="px-3 py-2">
            <p className="flex min-w-0 items-baseline gap-2 text-sm">
              <span className="w-12 shrink-0 text-xs text-gray-500 tabular-nums dark:text-gray-400">
                Fila {f.fila}
              </span>
              <span className="shrink-0 font-medium text-gray-800 dark:text-white/90">
                {f.codigo ?? "Sin código"}
              </span>
              {f.titulo ? (
                <span className="truncate text-gray-500 dark:text-gray-400">
                  {f.titulo}
                </span>
              ) : null}
            </p>
            {f.errores.length > 0 ? (
              <ul className="mt-0.5 space-y-0.5 ps-14">
                {f.errores.map((e, i) => (
                  <li
                    key={i}
                    className={cn(
                      "text-xs",
                      pestana === "ERROR"
                        ? "text-red-600 dark:text-red-400"
                        : "text-gray-500 dark:text-gray-400",
                    )}
                  >
                    <span className="font-medium">{e.columna}:</span>{" "}
                    {e.mensaje}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>

      <Pagination compact {...pagina.pagination} itemLabel="filas" />

      {resumen.conErrores > 0 ? (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Las filas con errores no se importan. Corrígelas en el Excel y vuelve
          a subirlo, o importa ahora solo las válidas.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Importar inmuebles desde la plantilla Excel en dos pasos: elegir archivo →
 * vista previa con errores por fila → importar solo las filas válidas.
 */
export default function ImportarInmueblesModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [archivo, setArchivo] = useState<File | null>(null);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [resumen, setResumen] = useState<ResumenImportacionInmuebles | null>(
    null,
  );
  const [versionInput, setVersionInput] = useState(0);
  const [descargando, setDescargando] = useState(false);

  const previsualizar = useMutation({
    mutationFn: (file: File) => enviar<ResumenImportacionInmuebles>(file, true),
    onSuccess: setResumen,
  });
  const importar = useMutation({
    mutationFn: (file: File) =>
      enviar<ResultadoImportacionInmuebles>(file, false),
    onSuccess: async (resultado) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.inmueblesAll });
      const omitidos = resultado.yaExisten + resultado.conErrores;
      toast.success(
        `Se importaron ${plural(resultado.creados, "inmueble", "inmuebles")}` +
          (omitidos > 0 ? ` · ${omitidos} omitidos` : ""),
      );
      cerrar();
    },
  });

  const ocupado = previsualizar.isPending || importar.isPending;

  function reiniciar() {
    setArchivo(null);
    setErrorArchivo(null);
    setResumen(null);
    previsualizar.reset();
    importar.reset();
    setVersionInput((v) => v + 1);
  }

  function cerrar() {
    if (ocupado) return;
    reiniciar();
    onClose();
  }

  async function descargarPlantilla() {
    setDescargando(true);
    try {
      const { nombreArchivo, mimeType, base64 } =
        await getPlantillaImportacionInmuebles();
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
      const a = document.createElement("a");
      a.href = url;
      a.download = nombreArchivo;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo descargar la plantilla",
      );
    } finally {
      setDescargando(false);
    }
  }

  function elegirArchivo(file: File | null) {
    setResumen(null);
    previsualizar.reset();
    importar.reset();
    if (!file) {
      setArchivo(null);
      setErrorArchivo(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      setArchivo(null);
      setErrorArchivo("Elige un archivo Excel .xlsx (la plantilla).");
      return;
    }
    if (file.size > MAX_BYTES) {
      setArchivo(null);
      setErrorArchivo("El archivo debe pesar como máximo 2 MB.");
      return;
    }
    setErrorArchivo(null);
    setArchivo(file);
  }

  const error =
    errorArchivo ??
    previsualizar.error?.message ??
    importar.error?.message ??
    null;

  return (
    <Modal
      open={open}
      onClose={cerrar}
      className="sm:max-w-xl"
      header={
        <ModalHeading
          icon="mdi:file-upload-outline"
          title="Importar inmuebles"
          description={
            resumen
              ? "Revisa el resultado antes de importar."
              : "Carga varios inmuebles a la vez desde un Excel."
          }
        />
      }
      footer={
        <ModalFooter>
          {resumen ? (
            <>
              <Button
                variant="outline"
                size="sm"
                disabled={ocupado}
                onClick={reiniciar}
              >
                Elegir otro archivo
              </Button>
              <Button
                size="sm"
                loading={importar.isPending}
                disabled={!archivo || resumen.validas === 0}
                onClick={() => archivo && importar.mutate(archivo)}
              >
                {resumen.validas > 0
                  ? `Importar ${plural(resumen.validas, "inmueble", "inmuebles")}`
                  : "Nada que importar"}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                disabled={ocupado}
                onClick={cerrar}
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                loading={previsualizar.isPending}
                disabled={!archivo}
                onClick={() => archivo && previsualizar.mutate(archivo)}
              >
                Revisar archivo
              </Button>
            </>
          )}
        </ModalFooter>
      }
    >
      <div className="space-y-4 px-6 pb-2">
        {!resumen ? (
          <>
            <section className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  1. Descarga la plantilla
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Trae las columnas, listas desplegables e instrucciones.
                </p>
              </div>
              <Button
                variant="outline"
                size="xs"
                loading={descargando}
                startIcon={<Icon name="mdi:microsoft-excel" size={18} />}
                onClick={descargarPlantilla}
                className="shrink-0"
              >
                Descargar plantilla
              </Button>
            </section>

            <section className="space-y-2">
              <Label htmlFor="importar-inmuebles-archivo" className="mb-0">
                2. Sube la plantilla llenada
              </Label>
              <FileInput
                key={versionInput}
                id="importar-inmuebles-archivo"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                disabled={ocupado}
                invalid={Boolean(error)}
                describedBy="importar-inmuebles-ayuda"
                onChange={(event) =>
                  elegirArchivo(event.target.files?.[0] ?? null)
                }
              />
              <p
                id="importar-inmuebles-ayuda"
                className="text-xs text-gray-500 dark:text-gray-400"
              >
                {archivo
                  ? `${archivo.name} · ${tamano(archivo.size)}`
                  : "Solo .xlsx, hasta 2 MB y 1000 inmuebles. Los códigos que ya existen se omiten."}
              </p>
            </section>
          </>
        ) : (
          <RevisionImportacion resumen={resumen} />
        )}

        {error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
