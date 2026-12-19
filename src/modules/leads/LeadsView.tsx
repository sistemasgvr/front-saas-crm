"use client";

import { cn } from "@/src/lib/cn";
import AsignadoInactivoAviso from "@/src/components/ui/AsignadoInactivoAviso";
import { useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/src/components/tables";
import EntityCell from "@/src/components/ui/avatar/EntityCell";
import EmptyState from "@/src/components/ui/EmptyState";
import DynamicFilters from "@/src/components/ui/filters/DynamicFilters";
import type { DynamicFilterFieldDef, DynamicFilterValues } from "@/src/components/ui/filters/types";
import { Icon } from "@/src/components/ui/Icon";
import MobileCard, { desktopTableClass, mobileCardsClass } from "@/src/components/ui/MobileCard";
import PageHeader from "@/src/components/ui/PageHeader";
import Pagination from "@/src/components/ui/Pagination";
import { usePageSize } from "@/src/components/ui/use-page-size";
import { QueryError } from "@/src/components/ui/PageLoader";
import { TablePageSkeleton } from "@/src/components/ui/skeletons";
import TableAction from "@/src/components/ui/TableAction";
import TableCard, { tdClass, tdPrimaryClass, thClass, thClassEnd } from "@/src/components/ui/TableCard";
import { queryKeys } from "@/src/lib/query/keys";
import { aplicarCascadaFiltros, CASCADA_META_LEADS } from "@/src/components/ui/filters/cascadeFilters";
import LeadAssignmentActions from "./LeadAssignmentActions";
import NuevoLeadModal from "./NuevoLeadModal";
import Button from "@/src/components/ui/button/Button";
import {
  getAnunciosFiltro,
  getAsignables,
  getCampanasFiltro,
  getCuentasFiltro,
  getFormulariosFiltro,
  getLeads,
  getPaginasFiltro,
} from "./queries";
import type { AnuncioFiltroOpcion, CampanaFiltroOpcion, LeadResumen, ReferenciaNombrada } from "./types";
import EstadoPipelineBadge from "./EstadoPipelineBadge";
import OrigenLeadBadge from "./OrigenLeadBadge";
import { ETIQUETA_TIPO_LEAD } from "./pipeline";
import { usePermisos } from "@/src/context/PermisosContext";
import { useOpcionesEstadoGestion } from "./use-pipeline-meta";


const fechaLima = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  dateStyle: "short",
});
const horaLima = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  timeStyle: "short",
  hourCycle: "h23",
});

function FechaLead({ iso, conIcono = false }: { iso: string | null; conIcono?: boolean }) {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";

  return (
    <time dateTime={iso} className="inline-flex items-start gap-1.5 tabular-nums">
      {conIcono && (
        <Icon name="mdi:calendar-clock-outline" size={16} className="mt-0.5 shrink-0 text-gray-400" />
      )}
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-gray-600 dark:text-gray-300">{fechaLima.format(fecha)}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">{horaLima.format(fecha)}</span>
      </span>
    </time>
  );
}

function AsignadoLead({ asignado }: { asignado: NonNullable<LeadResumen["asignado"]> }) {
  return (
    <span className="flex w-full min-w-0 items-start gap-1.5">
      <Icon name="mdi:account-check-outline" size={16} className="mt-0.5 shrink-0 text-gray-400" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{asignado.nombre}</span>
      <AsignadoInactivoAviso asignado={asignado} />
    </span>
  );
}

function LeadMobileCard({
  lead,
}: {
  lead: LeadResumen;
}) {
  const nombre = lead.nombre ?? "Sin nombre";
  const texto = (value: string | null | undefined) => {
    const t = value?.trim() || "—";
    return (
      <span className="min-w-0 truncate" title={t}>
        {t}
      </span>
    );
  };

  return (
    <MobileCard
      header={<EntityCell name={nombre} subtitle={lead.email ?? "Sin email"} icon="mdi:account-outline" size="md" />}
      aside={
        <>
          <OrigenLeadBadge origen={lead.origen} />
          {lead.tipoLead ? (
            <span className="text-xs text-gray-400">{ETIQUETA_TIPO_LEAD[lead.tipoLead] ?? lead.tipoLead}</span>
          ) : null}
          <EstadoPipelineBadge tipoLead={lead.tipoLead} estado={lead.estadoGestion} />
        </>
      }
      fields={[
        { label: "Teléfono", value: texto(lead.telefono) },
        ...(lead.inmuebleInteres
          ? [
              {
                label: "Inmueble",
                value: texto(`${lead.inmuebleInteres.codigo} · ${lead.inmuebleInteres.titulo}`),
              },
            ]
          : []),
        { label: "Campaña", value: texto(lead.campana?.nombre) },
        { label: "Anuncio", value: texto(lead.anuncio?.nombre) },
        {
          label: "Asignado",
          value: lead.asignado ? (
            <AsignadoLead asignado={lead.asignado} />
          ) : (
            <span className="text-amber-500">Sin asignar</span>
          ),
        },
        { label: "Fecha", value: <FechaLead iso={lead.fechaLead} /> },
      ]}
      actions={
        <>
          <LeadAssignmentActions leadId={lead.id} asignado={lead.asignado} />
          <TableAction href={`/leads/${lead.id}`} icon="mdi:eye-outline" label={`Ver ${nombre}`} />
        </>
      }
    />
  );
}

function CeldaConIcono({
  icon,
  value,
  fallback = "—",
  className = "",
}: {
  icon: string;
  value: string | null | undefined;
  fallback?: string;
  className?: string;
}) {
  const texto = value?.trim() || fallback;
  return (
    <span className={`flex min-w-0 items-center gap-1.5 ${className}`}>
      <Icon name={icon} size={16} className="shrink-0 text-gray-400" />
      <span className="truncate" title={texto}>
        {texto}
      </span>
    </span>
  );
}

export default function LeadsView({
  usuarioId,
  inmueblesHabilitado,
}: {
  usuarioId: string;
  inmueblesHabilitado: boolean;
}) {
  const searchParams = useSearchParams();
  const puede = usePermisos();
  const esAdmin = puede("leads.ver_todos");
  const opcionesPipeline = useOpcionesEstadoGestion();
  const puedeCrear = puede("leads.editar");
  /** Cada apertura monta el modal con una key nueva: formulario limpio. */
  const [nuevoLead, setNuevoLead] = useState({ abierto: false, key: 0 });
  const [values, setValues] = useState<DynamicFilterValues>(() => {
    const init: DynamicFilterValues = {};
    const metaPaginaId = searchParams.get("metaPaginaId");
    const metaCuentaId = searchParams.get("metaCuentaId");
    if (metaPaginaId) init.metaPaginaId = metaPaginaId;
    if (metaCuentaId) init.metaCuentaId = metaCuentaId;
    return init;
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const cambiarPageSize = (next: number) => {
    setPageSize(next);
    setPage(1);
  };
  const deferredQ = useDeferredValue(values.q ?? "");

  const filtro = {
    q: deferredQ.trim() || undefined,
    campanaId: values.campanaId || undefined,
    anuncioId: values.anuncioId || undefined,
    metaPaginaId: values.metaPaginaId || undefined,
    metaCuentaId: values.metaCuentaId || undefined,
    formularioId: values.formularioId || undefined,
    fechaDesde: values.fechaDesde || undefined,
    fechaHasta: values.fechaHasta || undefined,
    asignado: values.asignado || undefined,
    tipoLead: values.tipoLead || undefined,
    estadoGestion: values.estadoGestion || undefined,
    orden: values.orden === "antiguos" ? ("antiguos" as const) : undefined,
    page,
    pageSize,
  };

  const campanasQuery = useQuery({ queryKey: queryKeys.metaCampaigns, queryFn: () => getCampanasFiltro() });
  const anunciosQuery = useQuery({ queryKey: queryKeys.metaAds, queryFn: () => getAnunciosFiltro() });
  const paginasQuery = useQuery({ queryKey: queryKeys.metaPagesFiltro, queryFn: () => getPaginasFiltro() });
  const cuentasQuery = useQuery({ queryKey: queryKeys.metaAdAccountsFiltro, queryFn: () => getCuentasFiltro() });
  const formulariosQuery = useQuery({
    queryKey: queryKeys.metaFormsFiltro(values.metaPaginaId),
    queryFn: () => getFormulariosFiltro(values.metaPaginaId || undefined),
  });
  const asignablesQuery = useQuery({
    queryKey: queryKeys.leadsAsignables,
    queryFn: getAsignables,
    enabled: esAdmin,
  });
  const leadsQuery = useQuery({ queryKey: queryKeys.leads(filtro), queryFn: () => getLeads(filtro) });

  const campanasFiltradas = useMemo(() => {
    const todas = (campanasQuery.data ?? []) as CampanaFiltroOpcion[];
    if (!values.metaCuentaId) return todas;
    return todas.filter((c) => c.metaCuentaPublicitariaId === values.metaCuentaId);
  }, [campanasQuery.data, values.metaCuentaId]);

  const anunciosFiltrados = useMemo(() => {
    const todos = (anunciosQuery.data ?? []) as AnuncioFiltroOpcion[];
    const campanaIds = new Set(campanasFiltradas.map((c) => c.id));
    return todos.filter((anuncio) => {
      if (values.campanaId) {
        return anuncio.campanaId ? anuncio.campanaId === values.campanaId : false;
      }
      if (values.metaCuentaId) {
        return anuncio.campanaId ? campanaIds.has(anuncio.campanaId) : false;
      }
      return true;
    });
  }, [anunciosQuery.data, campanasFiltradas, values.campanaId, values.metaCuentaId]);

  const fields = useMemo<DynamicFilterFieldDef[]>(
    () => [
      { key: "q", label: "Buscar", type: "text", placeholder: "Nombre, email o teléfono" },
      {
        key: "metaCuentaId",
        label: "Cuenta publicitaria",
        type: "select",
        searchable: true,
        placeholder: "Todas",
        searchPlaceholder: "Buscar cuenta...",
        options: (cuentasQuery.data ?? []).map((cuenta: ReferenciaNombrada) => ({
          value: cuenta.id,
          label: cuenta.nombre,
        })),
      },
      {
        key: "campanaId",
        label: "Campaña",
        type: "select",
        searchable: true,
        placeholder: "Todas",
        searchPlaceholder: "Buscar campaña...",
        options: campanasFiltradas.map((campana) => ({
          value: campana.id,
          label: campana.nombre,
        })),
      },
      {
        key: "anuncioId",
        label: "Anuncio",
        type: "select",
        searchable: true,
        placeholder: "Todos",
        searchPlaceholder: "Buscar anuncio...",
        options: anunciosFiltrados.map((anuncio) => ({
          value: anuncio.id,
          label: anuncio.nombre,
        })),
      },
      {
        key: "metaPaginaId",
        label: "Página",
        type: "select",
        searchable: true,
        placeholder: "Todas",
        searchPlaceholder: "Buscar página...",
        options: (paginasQuery.data ?? []).map((pagina: ReferenciaNombrada) => ({
          value: pagina.id,
          label: pagina.nombre,
        })),
      },
      {
        key: "formularioId",
        label: "Formulario",
        type: "select",
        searchable: true,
        placeholder: "Todos",
        searchPlaceholder: "Buscar formulario...",
        options: (formulariosQuery.data ?? []).map((formulario: ReferenciaNombrada) => ({
          value: formulario.id,
          label: formulario.nombre,
        })),
      },
      { key: "fechaDesde", label: "Ingreso desde", type: "datetime" },
      { key: "fechaHasta", label: "Ingreso hasta", type: "datetime" },
      {
        key: "tipoLead",
        label: "Tipo",
        type: "select",
        placeholder: "Todos",
        options: [
          { value: "COMPRA", label: "Compra" },
          { value: "VENTA", label: "Venta" },
          { value: "OTRO", label: "Otro" },
        ],
      },
      {
        key: "estadoGestion",
        label: "Pipeline",
        type: "select",
        placeholder: "Todos",
        options: opcionesPipeline,
      },
      {
        key: "asignado",
        label: "Asignación",
        type: "select",
        placeholder: "Mis leads y sin asignar",
        options: [
          { value: usuarioId, label: "Mis leads" },
          { value: "sin_asignar", label: "Sin asignar" },
          ...(esAdmin
            ? [
                { value: "", label: "Todos" },
                ...(asignablesQuery.data ?? [])
                  .filter((u: ReferenciaNombrada) => u.id !== usuarioId)
                  .map((u: ReferenciaNombrada) => ({ value: u.id, label: u.nombre })),
              ]
            : []),
        ],
      },
      {
        key: "orden",
        label: "Ordenar por",
        type: "select",
        placeholder: "Más recientes",
        options: [{ value: "antiguos", label: "Más antiguos" }],
      },
    ],
    [
      campanasFiltradas,
      anunciosFiltrados,
      paginasQuery.data,
      cuentasQuery.data,
      formulariosQuery.data,
      asignablesQuery.data,
      esAdmin,
      usuarioId,
      opcionesPipeline,
    ],
  );

  return (
    <div data-tour="leads-page">
      <PageHeader
        title="Leads"
        description="Contactos captados desde Meta, WhatsApp o registrados manualmente."
        action={{ href: "/leads/tablero", label: "Tablero", icon: "mdi:view-column-outline" }}
      >
        <DynamicFilters
          fields={fields}
          values={values}
          onChange={(next) => {
            setValues((prev) => aplicarCascadaFiltros(prev, next, CASCADA_META_LEADS));
            setPage(1);
          }}
        />
        {puedeCrear ? (
          <Button
            size="sm"
            startIcon={<Icon name="mdi:account-plus-outline" size={18} />}
            onClick={() => setNuevoLead((prev) => ({ abierto: true, key: prev.key + 1 }))}
          >
            Nuevo lead
          </Button>
        ) : null}
      </PageHeader>

      {puedeCrear ? (
        <NuevoLeadModal
          key={nuevoLead.key}
          open={nuevoLead.abierto}
          onClose={() => setNuevoLead((prev) => ({ ...prev, abierto: false }))}
          usuarioId={usuarioId}
          puedeAsignar={puede("leads.asignar")}
          inmueblesHabilitado={inmueblesHabilitado}
        />
      ) : null}

      {(campanasQuery.isError ||
        anunciosQuery.isError ||
        paginasQuery.isError ||
        cuentasQuery.isError ||
        formulariosQuery.isError) && (
        <div className="mb-4 space-y-2">
          {campanasQuery.isError && <QueryError error={campanasQuery.error} />}
          {anunciosQuery.isError && <QueryError error={anunciosQuery.error} />}
          {paginasQuery.isError && <QueryError error={paginasQuery.error} />}
          {cuentasQuery.isError && <QueryError error={cuentasQuery.error} />}
          {formulariosQuery.isError && <QueryError error={formulariosQuery.error} />}
        </div>
      )}

      {leadsQuery.isLoading ? (
        <TablePageSkeleton cols={7} />
      ) : leadsQuery.isError ? (
        <QueryError error={leadsQuery.error} />
      ) : (
        <>
          <div className={mobileCardsClass}>
            {leadsQuery.data?.data.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
                <EmptyState
                  icon="mdi:account-search-outline"
                  title="No hay leads con estos filtros"
                  description="Prueba a cambiar la búsqueda, sincronizar desde Meta o ampliar el rango de fechas."
                />
              </div>
            ) : (
              (leadsQuery.data?.data ?? []).map((lead: LeadResumen) => (
                <LeadMobileCard key={lead.id} lead={lead} />
              ))
            )}
          </div>

          <div className={desktopTableClass}>
        <TableCard
          footer={
            leadsQuery.data ? (
              <Pagination
                page={leadsQuery.data.page}
                pageSize={leadsQuery.data.pageSize}
                total={leadsQuery.data.total}
                totalPages={leadsQuery.data.totalPages}
                onPageChange={setPage}
                onPageSizeChange={cambiarPageSize}
                itemLabel="leads"
              />
            ) : null
          }
        >
          <Table className="w-full min-w-[58rem]! table-fixed">
            <TableHeader className="border-b border-gray-100 dark:border-white/5">
              <TableRow>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[17%]")}>
                  Contacto
                </TableCell>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[17%]")}>
                  Teléfono
                </TableCell>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[8%]")}>
                  Campaña
                </TableCell>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[8%]")}>
                  Anuncio
                </TableCell>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[13%]")}>
                  Estado
                </TableCell>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[13%]")}>
                  Asignado
                </TableCell>
                <TableCell isHeader className={cn(thClass, "sm:px-3 w-[11%]")}>
                  Fecha
                </TableCell>
                <TableCell isHeader className={cn(thClassEnd, "sm:px-3 w-[13%]")}>
                  Acción
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
              {leadsQuery.data?.data.length === 0 && (
                <EmptyState
                  colSpan={8}
                  icon="mdi:account-search-outline"
                  title="No hay leads con estos filtros"
                  description="Prueba a cambiar la búsqueda, sincronizar desde Meta o ampliar el rango de fechas."
                />
              )}
              {(leadsQuery.data?.data ?? []).map((lead: LeadResumen) => {
                const nombre = lead.nombre ?? "Sin nombre";
                return (
                  <TableRow key={lead.id}>
                    <TableCell className={cn(tdPrimaryClass, "min-w-0 sm:px-3")}>
                      <EntityCell name={nombre} subtitle={lead.email ?? "Sin email"} icon="mdi:account-outline" size="sm" />
                    </TableCell>
                    <TableCell className={cn(tdClass, "min-w-0 sm:px-3")}>
                      <CeldaConIcono icon="mdi:phone-outline" value={lead.telefono} className="text-gray-600 dark:text-gray-300" />
                    </TableCell>
                    <TableCell className={cn(tdClass, "min-w-0 sm:px-3")}>
                      <CeldaConIcono icon="mdi:bullhorn-outline" value={lead.campana?.nombre} />
                    </TableCell>
                    <TableCell className={cn(tdClass, "min-w-0 sm:px-3")}>
                      <CeldaConIcono icon="mdi:image-outline" value={lead.anuncio?.nombre} />
                    </TableCell>
                    <TableCell className={cn(tdClass, "min-w-0 sm:px-3")}>
                      <div className="flex flex-col items-start gap-1">
                        <OrigenLeadBadge origen={lead.origen} />
                        {lead.tipoLead && (
                          <span className="text-xs text-gray-400">
                            {ETIQUETA_TIPO_LEAD[lead.tipoLead] ?? lead.tipoLead}
                          </span>
                        )}
                        <EstadoPipelineBadge tipoLead={lead.tipoLead} estado={lead.estadoGestion} />
                      </div>
                    </TableCell>
                    <TableCell className={cn(tdClass, "min-w-0 sm:px-3")}>
                      {lead.asignado ? (
                        <AsignadoLead asignado={lead.asignado} />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm text-amber-500">
                          <Icon name="mdi:account-question-outline" size={16} className="shrink-0" />
                          Sin asignar
                        </span>
                      )}
                    </TableCell>
                    <TableCell className={cn(tdClass, "min-w-0 sm:px-3")}>
                      <FechaLead iso={lead.fechaLead} conIcono />
                    </TableCell>
                    <TableCell className="px-5 py-4 sm:px-3">
                      <div className="flex items-center justify-end gap-1">
                        <LeadAssignmentActions leadId={lead.id} asignado={lead.asignado} />
                        <TableAction href={`/leads/${lead.id}`} icon="mdi:eye-outline" label={`Ver ${nombre}`} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableCard>
          </div>

          {leadsQuery.data ? (
            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50/70 px-5 py-5 dark:border-gray-800 dark:bg-white/2 lg:hidden">
              <Pagination
                page={leadsQuery.data.page}
                pageSize={leadsQuery.data.pageSize}
                total={leadsQuery.data.total}
                totalPages={leadsQuery.data.totalPages}
                onPageChange={setPage}
                onPageSizeChange={cambiarPageSize}
                itemLabel="leads"
              />
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
