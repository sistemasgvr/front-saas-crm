"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/src/components/tables";
import Badge from "@/src/components/ui/badge/Badge";
import EmptyState from "@/src/components/ui/EmptyState";
import DynamicFilters from "@/src/components/ui/filters/DynamicFilters";
import type { DynamicFilterFieldDef, DynamicFilterValues } from "@/src/components/ui/filters/types";
import MobileCard, { desktopTableClass, mobileCardsClass } from "@/src/components/ui/MobileCard";
import { QueryError } from "@/src/components/ui/PageLoader";
import Pagination from "@/src/components/ui/Pagination";
import { usePageSize } from "@/src/components/ui/use-page-size";
import { TablePageSkeleton } from "@/src/components/ui/skeletons";
import TableSectionCard, {
  sectionTbodyClass,
  sectionTdClass,
  sectionTdPrimaryClass,
  sectionThClass,
  sectionTheadClass,
} from "@/src/components/ui/TableSectionCard";
import { queryKeys } from "@/src/lib/query/keys";
import type { CategoriaBitacora, FiltroBitacora, RegistroBitacora } from "../types";
import { getAdminOrganizationBitacora } from "./queries";


const CATEGORIAS: { value: CategoriaBitacora; label: string }[] = [
  { value: "configuracion", label: "Configuración" },
  { value: "usuarios", label: "Usuarios y roles" },
  { value: "integraciones", label: "Integraciones" },
  { value: "leads", label: "Leads" },
  { value: "inmuebles", label: "Inmuebles" },
  { value: "chats", label: "Chats y llamadas" },
  { value: "sesion", label: "Sesión" },
  { value: "admin", label: "Admin de plataforma" },
  { value: "otros", label: "Otros" },
];
const ETIQUETA_CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.value, c.label])) as Record<CategoriaBitacora, string>;

const FECHA = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  dateStyle: "short",
  timeStyle: "medium",
});

/** `YYYY-MM-DD` del filtro como medianoche de Lima (UTC-5, sin horario de verano). */
function inicioDiaLima(dia: string, sumarDias = 0): string {
  const fecha = new Date(`${dia}T00:00:00-05:00`);
  fecha.setUTCDate(fecha.getUTCDate() + sumarDias);
  return fecha.toISOString();
}

function Resultado({ r }: { r: RegistroBitacora }) {
  return (
    <Badge color={r.exito ? "success" : "error"} size="sm">
      {r.exito ? "OK" : `Error ${r.estadoHttp}`}
    </Badge>
  );
}

function Usuario({ r }: { r: RegistroBitacora }) {
  if (!r.usuario) return <span className="text-gray-400">Sistema</span>;
  return (
    <div className="min-w-0">
      <p className="truncate text-sm text-gray-800 dark:text-white/90">
        {r.usuario.nombre}
        {r.usuario.esAdminPlataforma ? <span className="ms-1 text-xs text-brand-500">(GVR)</span> : null}
      </p>
      {r.usuario.email ? <p className="truncate text-xs text-gray-400">{r.usuario.email}</p> : null}
    </div>
  );
}

function Accion({ r }: { r: RegistroBitacora }) {
  return (
    <div className="min-w-0 max-w-md">
      <p className="text-sm text-gray-800 dark:text-white/90">{r.accion}</p>
      <p className="truncate text-xs text-gray-400" title={`${r.metodo} ${r.ruta}`}>
        {ETIQUETA_CATEGORIA[r.categoria]} · {r.metodo} {r.rutaLegible}
      </p>
      {r.errorMensaje ? <p className="mt-0.5 whitespace-normal text-xs text-red-600">{r.errorMensaje}</p> : null}
      {r.detalle !== null && r.detalle !== undefined ? (
        <details className="mt-1 whitespace-normal">
          <summary className="cursor-pointer text-xs font-medium text-brand-500 hover:text-brand-600">Ver detalle</summary>
          <pre className="mt-1 max-h-64 max-w-md overflow-auto rounded-lg bg-gray-50 p-2 text-xs text-gray-700 dark:bg-white/3 dark:text-gray-300">
            {JSON.stringify(r.detalle, null, 2)}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

export default function OrganizationAuditLog({ organizacionId }: { organizacionId: string }) {
  const [values, setValues] = useState<DynamicFilterValues>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();

  const filtro: FiltroBitacora = {
    page,
    pageSize,
    categoria: (values.categoria as CategoriaBitacora | undefined) || undefined,
    usuarioId: values.usuarioId || undefined,
    resultado: (values.resultado as FiltroBitacora["resultado"]) || undefined,
    desde: values.desde ? inicioDiaLima(values.desde) : undefined,
    hasta: values.hasta ? inicioDiaLima(values.hasta, 1) : undefined,
  };

  const query = useQuery({
    queryKey: queryKeys.adminOrganizationBitacora(organizacionId, filtro),
    queryFn: () => getAdminOrganizationBitacora(organizacionId, filtro),
    placeholderData: keepPreviousData,
  });
  const registros = query.data?.data ?? [];

  const fields: DynamicFilterFieldDef[] = [
    { key: "categoria", label: "Tipo", type: "select", placeholder: "Todos", options: CATEGORIAS },
    {
      key: "usuarioId",
      label: "Usuario",
      type: "select",
      placeholder: "Todos",
      searchable: true,
      options: (query.data?.usuarios ?? []).map((u) => ({ value: u.id, label: u.nombre || u.email })),
    },
    {
      key: "resultado",
      label: "Resultado",
      type: "select",
      placeholder: "Todos",
      options: [
        { value: "exito", label: "Correctos" },
        { value: "error", label: "Con error" },
      ],
    },
    { key: "desde", label: "Desde", type: "date" },
    { key: "hasta", label: "Hasta", type: "date" },
  ];

  const paginacion = query.data ? (
    <Pagination
      page={query.data.page}
      pageSize={query.data.pageSize}
      total={query.data.total}
      totalPages={query.data.totalPages}
      onPageChange={setPage}
      onPageSizeChange={(next) => {
        setPageSize(next);
        setPage(1);
      }}
      itemLabel="registros"
    />
  ) : null;

  const vacio = (
    <EmptyState
      icon="mdi:clipboard-text-clock-outline"
      title="Sin registros con estos filtros."
      description="La bitácora guarda los últimos 30 días."
    />
  );

  return (
    <TableSectionCard
      title="Bitácora"
      desc="Cambios y acciones de la empresa (últimos 30 días)."
      help="Se arma con la auditoría de solicitudes al servidor: quién hizo qué, cuándo, desde qué IP y si salió bien. Las lecturas y el tráfico automático (notificaciones, “escribiendo…”, refresco de sesión) no se muestran."
      actions={
        <DynamicFilters
          fields={fields}
          values={values}
          onChange={(next) => {
            setValues(next);
            setPage(1);
          }}
        />
      }
      footer={paginacion}
    >
      {query.isLoading ? (
        <TablePageSkeleton cols={5} />
      ) : query.isError ? (
        <QueryError error={query.error} />
      ) : (
        <>
          <div className={mobileCardsClass}>
            {registros.length === 0
              ? vacio
              : registros.map((r) => (
                  <MobileCard
                    key={r.id}
                    header={<Accion r={r} />}
                    aside={<Resultado r={r} />}
                    fields={[
                      { label: "Fecha", value: FECHA.format(new Date(r.fecha)) },
                      { label: "Usuario", value: <Usuario r={r} /> },
                      { label: "IP", value: r.ip ?? "—" },
                    ]}
                  />
                ))}
          </div>
          <div className={desktopTableClass}>
            <Table>
              <TableHeader className={sectionTheadClass}>
                <TableRow>
                  <TableCell isHeader className={sectionThClass}>Fecha</TableCell>
                  <TableCell isHeader className={sectionThClass}>Usuario</TableCell>
                  <TableCell isHeader className={sectionThClass}>Acción</TableCell>
                  <TableCell isHeader className={sectionThClass}>Resultado</TableCell>
                  <TableCell isHeader className={sectionThClass}>IP</TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className={sectionTbodyClass}>
                {registros.length === 0 && (
                  <EmptyState
                    colSpan={5}
                    icon="mdi:clipboard-text-clock-outline"
                    title="Sin registros con estos filtros."
                    description="La bitácora guarda los últimos 30 días."
                  />
                )}
                {registros.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className={sectionTdClass}>{FECHA.format(new Date(r.fecha))}</TableCell>
                    <TableCell className={sectionTdPrimaryClass}>
                      <div className="max-w-56">
                        <Usuario r={r} />
                      </div>
                    </TableCell>
                    <TableCell className={sectionTdPrimaryClass}>
                      <Accion r={r} />
                    </TableCell>
                    <TableCell className={sectionTdClass}>
                      <Resultado r={r} />
                    </TableCell>
                    <TableCell className={sectionTdClass}>{r.ip ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </TableSectionCard>
  );
}
