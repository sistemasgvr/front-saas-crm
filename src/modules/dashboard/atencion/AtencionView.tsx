"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/src/components/tables";
import BarChart from "@/src/components/charts/BarChart";
import MetricCard from "@/src/components/common/MetricCard";
import Badge from "@/src/components/ui/badge/Badge";
import Button from "@/src/components/ui/button/Button";
import EmptyState from "@/src/components/ui/EmptyState";
import HelpTooltip from "@/src/components/ui/HelpTooltip";
import { Icon } from "@/src/components/ui/Icon";
import DynamicFilters from "@/src/components/ui/filters/DynamicFilters";
import type {
  DynamicFilterFieldDef,
  DynamicFilterValues,
} from "@/src/components/ui/filters/types";
import MobileCard, {
  desktopTableClass,
  mobileCardsClass,
} from "@/src/components/ui/MobileCard";
import PageHeader from "@/src/components/ui/PageHeader";
import { QueryError } from "@/src/components/ui/PageLoader";
import Pagination from "@/src/components/ui/Pagination";
import {
  ChartPanelSkeleton,
  KpiCardsSkeleton,
  TablePageSkeleton,
} from "@/src/components/ui/skeletons";
import TableSectionCard, {
  sectionTbodyClass,
  sectionTdClass,
  sectionTdPrimaryClass,
  sectionThClass,
  sectionThClassEnd,
  sectionTheadClass,
} from "@/src/components/ui/TableSectionCard";
import { usePageSize } from "@/src/components/ui/use-page-size";
import { toast } from "sonner";
import { queryKeys } from "@/src/lib/query/keys";
import { usePermisos } from "@/src/context/PermisosContext";
import OrigenLeadBadge from "@/src/modules/leads/OrigenLeadBadge";
import { getAsignables, getCampanasFiltro } from "@/src/modules/leads/queries";
import type {
  CampanaFiltroOpcion,
  ReferenciaNombrada,
} from "@/src/modules/leads/types";
import {
  BADGE_NIVEL,
  COLOR_NIVEL,
  formatearDia,
  formatearDuracion,
  formatearFechaHora,
  formatearTasa,
  nivelMediana,
  nivelTasa,
  type NivelAtencion,
} from "./formato";
import { getAtencion, getAtencionXlsx } from "./queries";
import type {
  EstadoAtencion,
  FilaAtencion,
  FiltroAtencion,
  MetricasAsesor,
} from "./types";

const AYUDA =
  "Primera respuesta humana: el primer mensaje que un asesor envía al lead desde el CRM o desde el celular (WhatsApp Business). " +
  "No cuentan el bot, los mensajes del sistema ni las difusiones (el mismo mensaje a 10 chats o más en 10 minutos), salvo que el cliente haya escrito en las 24 h previas. " +
  "El tiempo de respuesta del asesor corre desde que se le asignó el lead; si no hubo asignación antes de responder, desde el ingreso. " +
  "Las respuestas desde el celular se atribuyen al asesor asignado al lead. Se usa la mediana porque las noches y los fines de semana inflan el promedio.";

const AYUDA_METRICAS = {
  mediana:
    "Tiempo típico que tarda un asesor en dar la primera respuesta humana. La mitad de los leads se respondió en menos tiempo y la otra mitad en más.",
  en15:
    "Porcentaje de leads que recibieron la primera respuesta humana en 15 minutos o menos, sobre los leads con dato.",
  en1h:
    "Porcentaje de leads que recibieron la primera respuesta humana en una hora o menos, sobre los leads con dato.",
  sinRespuesta:
    "Cantidad de leads del rango que todavía no reciben ninguna respuesta de un asesor.",
  medianaAsesor:
    "Tiempo típico de primera respuesta de cada asesor, del más lento al más rápido. Verde es hasta 15 minutos, ámbar hasta una hora y rojo más de una hora. Solo aparecen los asesores con al menos un lead respondido.",
  en15Asesor:
    "Porcentaje de leads de cada asesor que recibieron la primera respuesta en 15 minutos o menos, del más bajo al más alto. Verde es desde 80 por ciento, ámbar desde 50 por ciento y rojo por debajo.",
  porAsesor:
    "Resumen por asesor: leads asignados, cuántos respondió, cuántos siguen sin respuesta, su tiempo típico y qué porcentaje respondió en 15 minutos y en una hora. Los porcentajes se calculan sobre los leads con dato. Verde es bueno, ámbar es regular y rojo es malo.",
  detalle:
    "Cada fila es un lead: cuándo ingresó, cuándo se asignó, cuándo recibió la primera respuesta humana, cuánto tardó, desde dónde se respondió y qué asesor lo atiende.",
} as const;

const ESTADOS: Record<
  EstadoAtencion,
  { label: string; color: "success" | "warning" | "light" }
> = {
  RESPONDIDO: { label: "Respondido", color: "success" },
  SIN_RESPUESTA: { label: "Sin respuesta", color: "warning" },
  SIN_DATO: { label: "Sin dato", color: "light" },
};

function EstadoBadge({ fila }: { fila: FilaAtencion }) {
  const e = ESTADOS[fila.estado];
  return <Badge color={e.color}>{e.label}</Badge>;
}

function Via({ fila }: { fila: FilaAtencion }) {
  if (!fila.via) return <span>—</span>;
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap"
      title={
        fila.via === "CRM"
          ? "Respondió desde el CRM"
          : "Respondió desde el celular (WhatsApp Business)"
      }
    >
      {fila.via === "CRM" ? "CRM" : "Celular"}
    </span>
  );
}

function Lead({ fila }: { fila: FilaAtencion }) {
  const nombre = fila.nombre?.trim() || fila.telefono || "Sin nombre";
  return (
    <div className="min-w-0">
      {fila.conversacionId ? (
        <Link
          href={`/chats/${fila.conversacionId}`}
          className="block truncate text-sm font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
          title="Abrir el chat"
        >
          {nombre}
        </Link>
      ) : (
        <span className="block truncate text-sm font-medium text-gray-800 dark:text-white/90">
          {nombre}
        </span>
      )}
      <span className="mt-0.5 flex min-w-0 items-center gap-1.5">
        <OrigenLeadBadge origen={fila.origen} className="shrink-0" />
        {fila.campana ? (
          <span
            className="truncate text-xs text-gray-500 dark:text-gray-400"
            title={`Campaña: ${fila.campana}`}
          >
            {fila.campana}
          </span>
        ) : null}
      </span>
    </div>
  );
}

function Panel({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3">
      <div className="mb-2 flex items-center gap-1">
        <h2 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h2>
        {help && <HelpTooltip content={help} iconSize={14} />}
      </div>
      {children}
    </div>
  );
}

/** Valor con el color del semáforo; sin dato queda en texto normal. */
function ValorNivel({
  nivel,
  children,
}: {
  nivel: NivelAtencion | null;
  children: ReactNode;
}) {
  if (!nivel) return <span>{children}</span>;
  return <Badge color={BADGE_NIVEL[nivel]}>{children}</Badge>;
}

/** Los que más leads tienen sin responder, arriba. */
function ordenarAsesores(asesores: MetricasAsesor[]) {
  return [...asesores].sort(
    (a, b) => b.sinRespuesta - a.sinRespuesta || b.leads - a.leads,
  );
}

function NombreAsesor({
  asesor,
  onSeleccionar,
}: {
  asesor: MetricasAsesor;
  onSeleccionar: (asesor: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSeleccionar(asesor.usuarioId ?? "sin_asignar")}
      title={`Ver solo los leads de ${asesor.nombre}`}
      className="text-start text-sm font-medium text-gray-800 hover:text-brand-500 dark:text-white/90 dark:hover:text-brand-400"
    >
      {asesor.nombre}
    </button>
  );
}

function TablaAsesores({
  asesores,
  onSeleccionar,
}: {
  asesores: MetricasAsesor[];
  onSeleccionar: (asesor: string) => void;
}) {
  const ordenados = ordenarAsesores(asesores);
  const columnas = (a: MetricasAsesor) => [
    { label: "Leads", value: a.leads.toLocaleString("es-PE") },
    { label: "Respondidos", value: a.respondidos.toLocaleString("es-PE") },
    {
      label: "Sin respuesta",
      value:
        a.sinRespuesta > 0 ? (
          <Badge color="warning">{a.sinRespuesta.toLocaleString("es-PE")}</Badge>
        ) : (
          "0"
        ),
    },
    {
      label: "Mediana",
      value: (
        <ValorNivel nivel={nivelMediana(a.medianaMinutosRespuesta)}>
          {formatearDuracion(a.medianaMinutosRespuesta)}
        </ValorNivel>
      ),
    },
    {
      label: "En 15 min",
      value: (
        <ValorNivel nivel={nivelTasa(a.tasaEn15Min)}>
          {formatearTasa(a.tasaEn15Min)}
        </ValorNivel>
      ),
    },
    {
      label: "En 1 hora",
      value: (
        <ValorNivel nivel={nivelTasa(a.tasaEn1Hora)}>
          {formatearTasa(a.tasaEn1Hora)}
        </ValorNivel>
      ),
    },
  ];
  return (
    <>
      <div className={mobileCardsClass}>
        {ordenados.map((a) => (
          <MobileCard
            key={a.usuarioId ?? "sin_asignar"}
            header={<NombreAsesor asesor={a} onSeleccionar={onSeleccionar} />}
            fields={columnas(a)}
          />
        ))}
      </div>
      <div className={desktopTableClass}>
        <Table>
          <TableHeader className={sectionTheadClass}>
            <TableRow>
              <TableCell isHeader className={sectionThClass}>
                Asesor
              </TableCell>
              {columnas(ordenados[0]).map((c) => (
                <TableCell key={c.label} isHeader className={sectionThClassEnd}>
                  {c.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className={sectionTbodyClass}>
            {ordenados.map((a) => (
              <TableRow key={a.usuarioId ?? "sin_asignar"}>
                <TableCell className={sectionTdPrimaryClass}>
                  <NombreAsesor asesor={a} onSeleccionar={onSeleccionar} />
                </TableCell>
                {columnas(a).map((c) => (
                  <TableCell
                    key={c.label}
                    className={`${sectionTdClass} text-end`}
                  >
                    {c.value}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

export default function AtencionView({ pestanas }: { pestanas?: ReactNode }) {
  const [values, setValues] = useState<DynamicFilterValues>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const [exportando, setExportando] = useState(false);
  // Sin el permiso del equipo, el backend devuelve solo los leads propios.
  const equipo = usePermisos()("dashboard.atencion");

  const filtro: Omit<FiltroAtencion, "page" | "pageSize"> = {
    desde: values.desde || undefined,
    hasta: values.hasta || undefined,
    asesor: values.asesor || undefined,
    campanaId: values.campanaId || undefined,
    origen: values.origen || undefined,
    estado: (values.estado as EstadoAtencion | undefined) || undefined,
  };

  const query = useQuery({
    queryKey: ["dashboard", "atencion", { ...filtro, page, pageSize }],
    queryFn: () => getAtencion({ ...filtro, page, pageSize }),
    placeholderData: keepPreviousData,
  });
  const asesoresQuery = useQuery<ReferenciaNombrada[]>({
    queryKey: queryKeys.leadsAsignables,
    queryFn: () => getAsignables(),
    enabled: equipo,
  });
  const campanasQuery = useQuery<CampanaFiltroOpcion[]>({
    queryKey: queryKeys.metaCampaigns,
    queryFn: () => getCampanasFiltro(),
  });

  const fields = useMemo<DynamicFilterFieldDef[]>(
    () => [
      { key: "desde", label: "Ingreso desde", type: "datetime" },
      { key: "hasta", label: "Ingreso hasta", type: "datetime" },
      ...(equipo
        ? ([
            {
              key: "asesor",
              label: "Asesor",
              type: "select",
              searchable: true,
              placeholder: "Todos",
              searchPlaceholder: "Buscar asesor...",
              options: [
                { value: "sin_asignar", label: "Sin asignar" },
                ...(asesoresQuery.data ?? []).map((u) => ({
                  value: u.id,
                  label: u.nombre,
                })),
              ],
            },
          ] satisfies DynamicFilterFieldDef[])
        : []),
      {
        key: "origen",
        label: "Canal",
        type: "select",
        placeholder: "Todos",
        options: [
          { value: "WHATSAPP", label: "WhatsApp" },
          { value: "META", label: "Meta" },
          { value: "MANUAL", label: "Manual" },
        ],
      },
      {
        key: "campanaId",
        label: "Campaña",
        type: "select",
        searchable: true,
        placeholder: "Todas",
        searchPlaceholder: "Buscar campaña...",
        options: (campanasQuery.data ?? []).map((c) => ({
          value: c.id,
          label: c.nombre,
        })),
      },
      {
        key: "estado",
        label: "Respuesta",
        type: "select",
        placeholder: "Todas",
        options: [
          { value: "RESPONDIDO", label: "Respondidos" },
          { value: "SIN_RESPUESTA", label: "Sin respuesta" },
          { value: "SIN_DATO", label: "Sin dato" },
        ],
      },
    ],
    [asesoresQuery.data, campanasQuery.data, equipo],
  );

  async function exportar() {
    setExportando(true);
    try {
      const { nombreArchivo, mimeType, base64 } = await getAtencionXlsx(filtro);
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
      const a = document.createElement("a");
      a.href = url;
      a.download = nombreArchivo;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo exportar",
      );
    } finally {
      setExportando(false);
    }
  }

  const data = query.data;
  const resumen = data?.resumen;
  const filas = data?.leads.data ?? [];
  const asesores = data?.porAsesor ?? [];
  // Del peor al mejor, para que lo que hay que atender quede arriba.
  const conTiempos = asesores
    .filter((a) => a.medianaMinutosRespuesta !== null)
    .sort(
      (a, b) =>
        (b.medianaMinutosRespuesta ?? 0) - (a.medianaMinutosRespuesta ?? 0),
    );
  const porTasa15 = [...asesores].sort(
    (a, b) => (a.tasaEn15Min ?? 0) - (b.tasaEn15Min ?? 0),
  );
  const colorDe = (nivel: NivelAtencion | null) =>
    nivel ? COLOR_NIVEL[nivel] : "#98a2b3";

  function verAsesor(asesor: string) {
    setValues((prev) => ({ ...prev, asesor }));
    setPage(1);
  }

  const vacio = (
    <EmptyState
      icon="mdi:timer-sand"
      title="Sin leads con estos filtros."
      description="Prueba con otro rango de fechas."
    />
  );

  return (
    <div data-tour="dashboard-atencion">
      <PageHeader
        title={equipo ? "Dashboard" : "Mis métricas de atención"}
        description={
          equipo
            ? "Tiempo de primera respuesta humana a los leads, por asesor."
            : "Tu tiempo de primera respuesta a los leads que atiendes."
        }
        help={AYUDA}
      >
        <div className="flex items-center gap-2">
          <DynamicFilters
            fields={fields}
            values={values}
            onChange={(next) => {
              setValues(next);
              setPage(1);
            }}
          />
          <Button
            variant="outline"
            onClick={exportar}
            loading={exportando}
            disabled={!data || data.leads.total === 0}
            startIcon={<Icon name="vscode-icons:file-type-excel" size={18} />}
          >
            Exportar a Excel
          </Button>
        </div>
      </PageHeader>

      {pestanas}

      {query.isError ? (
        <QueryError error={query.error} />
      ) : !data || !resumen ? (
        <>
          <KpiCardsSkeleton />
          <ChartPanelSkeleton />
        </>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            {resumen.leads.toLocaleString("es-PE")} leads que ingresaron del{" "}
            {formatearDia(data.desde)} al {formatearDia(data.hasta)} ·{" "}
            {resumen.porCrm.toLocaleString("es-PE")} respondidos desde el CRM y{" "}
            {resumen.porCelular.toLocaleString("es-PE")} desde el celular
            {resumen.sinDato > 0
              ? ` · ${resumen.sinDato.toLocaleString("es-PE")} sin dato (mensajes anteriores a noviembre de 2026)`
              : ""}
          </p>

          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
            <MetricCard
              label="Mediana"
              help={AYUDA_METRICAS.mediana}
              value={formatearDuracion(resumen.medianaMinutosRespuesta)}
              icon="mdi:timer-outline"
            />
            <MetricCard
              label="En 15 min"
              help={AYUDA_METRICAS.en15}
              value={formatearTasa(resumen.tasaEn15Min)}
              icon="mdi:lightning-bolt-outline"
            />
            <MetricCard
              label="En 1 hora"
              help={AYUDA_METRICAS.en1h}
              value={formatearTasa(resumen.tasaEn1Hora)}
              icon="mdi:clock-check-outline"
            />
            <MetricCard
              label="Sin respuesta"
              help={AYUDA_METRICAS.sinRespuesta}
              value={resumen.sinRespuesta}
              icon="mdi:message-alert-outline"
            />
          </div>

          {equipo && (
            <>
              <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
                <Panel
                  title="Mediana de respuesta por asesor"
                  help={AYUDA_METRICAS.medianaAsesor}
                >
                  {conTiempos.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Sin respuestas en el rango seleccionado.
                    </p>
                  ) : (
                    <BarChart
                      categories={conTiempos.map((a) => a.nombre)}
                      data={conTiempos.map(
                        (a) => a.medianaMinutosRespuesta ?? 0,
                      )}
                      seriesName="Mediana"
                      formatValue={formatearDuracion}
                      barColors={conTiempos.map((a) =>
                        colorDe(nivelMediana(a.medianaMinutosRespuesta)),
                      )}
                      showValues
                      horizontal
                    />
                  )}
                </Panel>
                <Panel
                  title="Respondidos en 15 minutos por asesor"
                  help={AYUDA_METRICAS.en15Asesor}
                >
                  {asesores.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Sin leads en el rango seleccionado.
                    </p>
                  ) : (
                    <BarChart
                      categories={porTasa15.map((a) => a.nombre)}
                      data={porTasa15.map((a) =>
                        Math.round((a.tasaEn15Min ?? 0) * 100),
                      )}
                      seriesName="En 15 min"
                      formatValue={(v) => `${Math.round(v)}%`}
                      max={100}
                      barColors={porTasa15.map((a) =>
                        colorDe(nivelTasa(a.tasaEn15Min)),
                      )}
                      showValues
                      horizontal
                    />
                  )}
                </Panel>
              </div>

              <div className="mb-4">
                <TableSectionCard
                  title="Por asesor"
                  desc="Haz clic en un asesor para ver solo sus leads."
                  help={AYUDA_METRICAS.porAsesor}
                >
                  {asesores.length === 0 ? (
                    vacio
                  ) : (
                    <TablaAsesores
                      asesores={asesores}
                      onSeleccionar={verAsesor}
                    />
                  )}
                </TableSectionCard>
              </div>
            </>
          )}

          <TableSectionCard
            title="Detalle por lead"
            desc="Ingreso, asignación y primera respuesta humana de cada lead."
            help={AYUDA_METRICAS.detalle}
            footer={
              <Pagination
                page={data.leads.page}
                pageSize={data.leads.pageSize}
                total={data.leads.total}
                totalPages={data.leads.totalPages}
                onPageChange={setPage}
                onPageSizeChange={(next) => {
                  setPageSize(next);
                  setPage(1);
                }}
                itemLabel="leads"
              />
            }
          >
            {query.isFetching && query.isPlaceholderData ? (
              <TablePageSkeleton cols={7} />
            ) : (
              <>
                <div className={mobileCardsClass}>
                  {filas.length === 0
                    ? vacio
                    : filas.map((f) => (
                        <MobileCard
                          key={f.leadId}
                          header={<Lead fila={f} />}
                          aside={<EstadoBadge fila={f} />}
                          fields={[
                            {
                              label: "Ingreso",
                              value: formatearFechaHora(f.ingreso),
                            },
                            {
                              label: "Asignación",
                              value: formatearFechaHora(f.asignadoEn),
                            },
                            {
                              label: "Primera respuesta",
                              value: formatearFechaHora(f.primeraRespuestaEn),
                            },
                            {
                              label: "Tiempo de respuesta",
                              value: formatearDuracion(f.minutosRespuesta),
                            },
                            { label: "Desde", value: <Via fila={f} /> },
                            {
                              label: "Asesor",
                              value: f.responsable?.nombre ?? "Sin asignar",
                            },
                          ]}
                        />
                      ))}
                </div>
                <div className={desktopTableClass}>
                  <Table>
                    <TableHeader className={sectionTheadClass}>
                      <TableRow>
                        <TableCell isHeader className={sectionThClass}>
                          Lead
                        </TableCell>
                        <TableCell isHeader className={sectionThClass}>
                          Ingreso
                        </TableCell>
                        <TableCell isHeader className={sectionThClass}>
                          Asignación
                        </TableCell>
                        <TableCell isHeader className={sectionThClass}>
                          Primera respuesta
                        </TableCell>
                        <TableCell isHeader className={sectionThClassEnd}>
                          Tiempo
                        </TableCell>
                        <TableCell isHeader className={sectionThClass}>
                          Desde
                        </TableCell>
                        <TableCell isHeader className={sectionThClass}>
                          Asesor
                        </TableCell>
                        <TableCell isHeader className={sectionThClass}>
                          Estado
                        </TableCell>
                      </TableRow>
                    </TableHeader>
                    <TableBody className={sectionTbodyClass}>
                      {filas.length === 0 && (
                        <EmptyState
                          colSpan={8}
                          icon="mdi:timer-sand"
                          title="Sin leads con estos filtros."
                          description="Prueba con otro rango de fechas."
                        />
                      )}
                      {filas.map((f) => (
                        <TableRow key={f.leadId}>
                          <TableCell className={sectionTdPrimaryClass}>
                            <div className="max-w-56">
                              <Lead fila={f} />
                            </div>
                          </TableCell>
                          <TableCell className={sectionTdClass}>
                            {formatearFechaHora(f.ingreso)}
                          </TableCell>
                          <TableCell className={sectionTdClass}>
                            {formatearFechaHora(f.asignadoEn)}
                          </TableCell>
                          <TableCell className={sectionTdClass}>
                            {formatearFechaHora(f.primeraRespuestaEn)}
                          </TableCell>
                          <TableCell className={`${sectionTdClass} text-end`}>
                            <span
                              title={
                                f.minutosDesdeIngreso !== null
                                  ? `Desde el ingreso: ${formatearDuracion(f.minutosDesdeIngreso)}`
                                  : undefined
                              }
                            >
                              {formatearDuracion(f.minutosRespuesta)}
                            </span>
                          </TableCell>
                          <TableCell className={sectionTdClass}>
                            <Via fila={f} />
                          </TableCell>
                          <TableCell className={sectionTdClass}>
                            {f.responsable?.nombre ?? "Sin asignar"}
                          </TableCell>
                          <TableCell className={sectionTdClass}>
                            <EstadoBadge fila={f} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </TableSectionCard>
        </>
      )}
    </div>
  );
}
