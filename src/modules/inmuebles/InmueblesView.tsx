"use client";

import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/src/components/tables";
import Badge from "@/src/components/ui/badge/Badge";
import EmptyState from "@/src/components/ui/EmptyState";
import DynamicFilters from "@/src/components/ui/filters/DynamicFilters";
import type { DynamicFilterFieldDef, DynamicFilterValues } from "@/src/components/ui/filters/types";
import PageHeader from "@/src/components/ui/PageHeader";
import Pagination from "@/src/components/ui/Pagination";
import { usePageSize } from "@/src/components/ui/use-page-size";
import { QueryError } from "@/src/components/ui/PageLoader";
import { TablePageSkeleton } from "@/src/components/ui/skeletons";
import TableAction from "@/src/components/ui/TableAction";
import MobileCard, { desktopTableClass, mobileCardsClass } from "@/src/components/ui/MobileCard";
import TableCard, { tdClass, tdPrimaryClass, thClass, thClassEnd } from "@/src/components/ui/TableCard";
import { queryKeys } from "@/src/lib/query/keys";
import { getInmuebles } from "./queries";
import {
  ESTADOS_INMUEBLE_OPTIONS,
  OPERACIONES_INMUEBLE_OPTIONS,
  TIPOS_INMUEBLE_OPTIONS,
  etiquetaEstadoInmueble,
  etiquetaOperacionInmueble,
  etiquetaTipoInmueble,
  formatearPrecioInmueble,
  type InmuebleRow,
} from "./types";
import { usePermisos } from "@/src/context/PermisosContext";
import Button from "@/src/components/ui/button/Button";
import { Icon } from "@/src/components/ui/Icon";
import ImportarInmueblesModal from "./ImportarInmueblesModal";

const FIELDS: DynamicFilterFieldDef[] = [
  { key: "q", label: "Buscar", type: "text", placeholder: "Código, título, zona…" },
  {
    key: "tipo",
    label: "Tipo",
    type: "select",
    placeholder: "Todos",
    options: TIPOS_INMUEBLE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
  },
  {
    key: "operacion",
    label: "Operación",
    type: "select",
    placeholder: "Todas",
    options: OPERACIONES_INMUEBLE_OPTIONS.map((o) => ({
      value: o.value,
      label: o.label,
    })),
  },
  {
    key: "estadoInmueble",
    label: "Estado",
    type: "select",
    placeholder: "Todos",
    options: ESTADOS_INMUEBLE_OPTIONS.map((o) => ({
      value: o.value,
      label: o.label,
    })),
  },
];

function colorEstado(estado: string): "success" | "warning" | "error" | "light" {
  if (estado === "DISPONIBLE") return "success";
  if (estado === "RESERVADO") return "warning";
  if (estado === "VENDIDO") return "error";
  return "light";
}

function InmuebleMobileCard({ row }: { row: InmuebleRow }) {
  return (
    <MobileCard
      header={
        <>
          <Link
            href={`/inmuebles/${row.id}`}
            className="font-medium text-gray-800 hover:underline dark:text-white/90"
          >
            {row.codigo}
          </Link>
          <p className="mt-0.5 truncate text-xs text-gray-500">
            {row.titulo}
            {row.zona ? ` · ${row.zona}` : ""}
          </p>
        </>
      }
      aside={
        <Badge size="sm" color={colorEstado(row.estadoInmueble)}>
          {etiquetaEstadoInmueble(row.estadoInmueble)}
        </Badge>
      }
      fields={[
        { label: "Tipo", value: etiquetaTipoInmueble(row.tipo) },
        { label: "Operación", value: etiquetaOperacionInmueble(row.operacion) },
        {
          label: "Precio",
          value: (
            <span className="font-medium text-gray-800 dark:text-white/90">
              {formatearPrecioInmueble(row.precio, row.moneda)}
            </span>
          ),
        },
      ]}
      actions={<TableAction href={`/inmuebles/${row.id}`} label="Ver" icon="mdi:eye-outline" />}
    />
  );
}

export default function InmueblesView() {
  const puede = usePermisos();
  const puedeEditar = puede("inmuebles.crear");
  const [importando, setImportando] = useState(false);
  const [values, setValues] = useState<DynamicFilterValues>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const cambiarPageSize = (next: number) => {
    setPageSize(next);
    setPage(1);
  };
  const deferredQ = useDeferredValue(values.q ?? "");

  const filtro = {
    page,
    pageSize,
    q: deferredQ.trim() || undefined,
    tipo: values.tipo || undefined,
    operacion: values.operacion || undefined,
    estadoInmueble: values.estadoInmueble || undefined,
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.inmuebles(filtro),
    queryFn: () => getInmuebles(filtro),
  });
  const rows = data?.data ?? [];

  return (
    <div data-tour="properties-page">
      <PageHeader
        title="Inmuebles"
        description="Catálogo de propiedades para visitas y el embudo comercial."
        action={
          puedeEditar
            ? {
                href: "/inmuebles/nuevo",
                label: "Nuevo inmueble",
                icon: "mdi:home-plus-outline",
              }
            : undefined
        }
      >
        <DynamicFilters
          fields={FIELDS}
          values={values}
          onChange={(next) => {
            setValues(next);
            setPage(1);
          }}
        />
        {puedeEditar ? (
          <Button
            variant="outline"
            size="sm"
            startIcon={<Icon name="mdi:file-upload-outline" size={18} />}
            onClick={() => setImportando(true)}
          >
            Importar
          </Button>
        ) : null}
      </PageHeader>
      {puedeEditar ? (
        <ImportarInmueblesModal
          open={importando}
          onClose={() => setImportando(false)}
        />
      ) : null}

      {isLoading ? (
        <TablePageSkeleton cols={5} />
      ) : isError ? (
        <QueryError error={error} />
      ) : (
        <>
          <div className={mobileCardsClass}>
            {rows.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
                <EmptyState
                  icon="mdi:home-city-outline"
                  title="No hay inmuebles con estos filtros."
                  description={
                    puedeEditar
                      ? "Crea el primero para usarlo en visitas y el pipeline."
                      : "Pide a un administrador que cargue el catálogo."
                  }
                />
              </div>
            ) : (
              rows.map((row) => <InmuebleMobileCard key={row.id} row={row} />)
            )}
          </div>

          <div className={desktopTableClass}>
            <TableCard
              footer={
                data ? (
                  <Pagination
                    page={data.page}
                    pageSize={data.pageSize}
                    total={data.total}
                    totalPages={data.totalPages}
                    onPageChange={setPage}
                    onPageSizeChange={cambiarPageSize}
                    itemLabel="inmuebles"
                  />
                ) : null
              }
            >
              <Table className="table-fixed">
                <TableHeader className="border-b border-gray-100 dark:border-white/5">
                  <TableRow>
                    <TableCell isHeader className={`${thClass} w-[32%]`}>
                      Inmueble
                    </TableCell>
                    <TableCell isHeader className={`${thClass} w-[18%]`}>
                      Tipo / Op.
                    </TableCell>
                    <TableCell isHeader className={`${thClass} w-[18%]`}>
                      Precio
                    </TableCell>
                    <TableCell isHeader className={`${thClass} w-[16%]`}>
                      Estado
                    </TableCell>
                    <TableCell isHeader className={`${thClassEnd} w-[16%]`}>
                      Acción
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                  {rows.length === 0 && (
                    <EmptyState
                      colSpan={5}
                      icon="mdi:home-city-outline"
                      title="No hay inmuebles con estos filtros."
                      description={
                        puedeEditar
                          ? "Crea el primero para usarlo en visitas y el pipeline."
                          : "Pide a un administrador que cargue el catálogo."
                      }
                    />
                  )}
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className={tdPrimaryClass}>
                        <Link
                          href={`/inmuebles/${row.id}`}
                          className="font-medium text-gray-800 hover:underline dark:text-white/90"
                        >
                          {row.codigo}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-gray-500">
                          {row.titulo}
                          {row.zona ? ` · ${row.zona}` : ""}
                        </p>
                      </TableCell>
                      <TableCell className={tdClass}>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {etiquetaTipoInmueble(row.tipo)}
                        </span>
                        <p className="text-xs text-gray-500">
                          {etiquetaOperacionInmueble(row.operacion)}
                        </p>
                      </TableCell>
                      <TableCell className={tdClass}>
                        {formatearPrecioInmueble(row.precio, row.moneda)}
                      </TableCell>
                      <TableCell className={tdClass}>
                        <Badge size="sm" color={colorEstado(row.estadoInmueble)}>
                          {etiquetaEstadoInmueble(row.estadoInmueble)}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-5 py-4 sm:px-6">
                        <div className="flex justify-end">
                          <TableAction
                            href={`/inmuebles/${row.id}`}
                            label="Ver"
                            icon="mdi:eye-outline"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableCard>
          </div>

          {data ? (
            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50/70 px-5 py-5 dark:border-gray-800 dark:bg-white/2 lg:hidden">
              <Pagination
                page={data.page}
                pageSize={data.pageSize}
                total={data.total}
                totalPages={data.totalPages}
                onPageChange={setPage}
                onPageSizeChange={cambiarPageSize}
                itemLabel="inmuebles"
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
