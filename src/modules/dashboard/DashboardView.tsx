"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/src/components/ui/PageHeader";
import { QueryError } from "@/src/components/ui/PageLoader";
import {
  ChartPanelSkeleton,
  EmbudoSkeleton,
  KpiCardsSkeleton,
} from "@/src/components/ui/skeletons";
import DynamicFilters from "@/src/components/ui/filters/DynamicFilters";
import type {
  DynamicFilterFieldDef,
  DynamicFilterValues,
} from "@/src/components/ui/filters/types";
import LineChart from "@/src/components/charts/LineChart";
import BarChart from "@/src/components/charts/BarChart";
import { queryKeys } from "@/src/lib/query/keys";
import {
  getCampanasFiltro,
  getAnunciosFiltro,
  getConjuntosAnunciosFiltro,
  getCuentasFiltro,
  getAsignables,
} from "@/src/modules/leads/queries";
import { getInmueblesFiltro } from "@/src/modules/inmuebles/queries";
import {
  etiquetaInmuebleFiltro,
  type InmuebleFiltroOption,
} from "@/src/modules/inmuebles/types";
import {
  aplicarCascadaFiltros,
  CASCADA_META_ADS,
} from "@/src/components/ui/filters/cascadeFilters";
import type {
  AnuncioFiltroOpcion,
  CampanaFiltroOpcion,
  ConjuntoAnuncioFiltroOpcion,
  ReferenciaNombrada,
} from "@/src/modules/leads/types";
import MetricCard from "@/src/components/common/MetricCard";
import HelpTooltip from "@/src/components/ui/HelpTooltip";
import {
  getDashboardAdsKpis,
  getDashboardAdsSeries,
  getDashboardEmbudoKpis,
  getDashboardKpis,
  getDashboardSeries,
} from "./queries";
import type {
  DashboardKpis,
  DashboardSeries,
  EmbudoKpis,
  FiltroDashboard,
  KpisPublicitarios,
  SeriesPublicitarias,
} from "./types";
import { usePermisos } from "@/src/context/PermisosContext";


function formatearFechaCorta(fechaYYYYMMDD: string) {
  const [, mes, dia] = fechaYYYYMMDD.split("-");
  const meses = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  return `${dia} ${meses[Number(mes) - 1]}`;
}

function formatearMonto(valor: number | null, moneda: string | null) {
  if (valor === null) return "—";
  try {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: moneda ?? "USD",
    }).format(valor);
  } catch {
    return valor.toFixed(2);
  }
}

function formatearPorcentaje(ratio: number | null) {
  if (ratio === null) return "—";
  return `${(ratio * 100).toFixed(1)}%`;
}

function formatearHoras(horas: number | null) {
  if (horas === null) return "—";
  if (horas < 24) return `${horas.toFixed(1)} h`;
  const dias = horas / 24;
  return `${dias.toFixed(1)} d`;
}

const AYUDA = {
  total:
    "Cantidad de leads que cumplen los filtros elegidos. Si no eliges fechas, cuenta todos los leads registrados.",
  hoy: "Leads que ingresaron hoy, en hora de Lima, con los demás filtros aplicados.",
  semana:
    "Leads que ingresaron desde el lunes de esta semana, con los demás filtros aplicados.",
  mes: "Leads que ingresaron en el mes en curso, con los demás filtros aplicados.",
  leadsPeriodo:
    "Leads que ingresaron en el rango de fechas elegido. Si no eliges fechas, se usa el mes en curso.",
  tasaContacto:
    "Porcentaje de leads del periodo que llegaron al menos a la etapa Contactado, aunque luego hayan avanzado o se hayan cerrado.",
  conversionGanado:
    "Porcentaje de leads del periodo que hoy están en Cerrado ganado.",
  cerradosGanados:
    "Cantidad de leads del periodo que hoy están en Cerrado ganado.",
  leadsPorEtapa: "Cuántos leads del periodo están hoy en cada etapa del embudo.",
  tiempoEtapa:
    "Tiempo promedio que los leads pasan en cada etapa antes de moverse a la siguiente. Al lado va la cantidad de leads que hoy están en esa etapa.",
  porTipo:
    "Resumen del embudo separado por tipo de lead: cantidad, tasa de contacto y conversión a ganado.",
  inversion:
    "Monto gastado en Meta Ads en el periodo, según lo sincronizado desde la cuenta publicitaria.",
  ctr: "Porcentaje de personas que hicieron clic en el anuncio después de verlo. Se calcula como clics entre impresiones.",
  cpc: "Costo promedio de cada clic. Se calcula como inversión entre clics.",
  cpl: "Costo promedio de cada lead. Se calcula como inversión entre los leads que llegaron al CRM en el periodo.",
  leadsPorDia: "Cantidad de leads que ingresaron cada día del rango.",
  inversionPorDia:
    "Monto gastado en Meta Ads cada día del rango. Si hay varias cuentas, se muestra una línea por cuenta y el total.",
  leadsPorCampana: "Cantidad de leads que llegaron desde cada campaña de Meta.",
  leadsPorAnuncio: "Cantidad de leads que llegaron desde cada anuncio de Meta.",
  topInmuebles:
    "Inmuebles con más leads interesados en el rango, ordenados de mayor a menor.",
} as const;

/** Título de panel con su ayuda al lado. */
function TituloConAyuda({
  as: Tag = "h2",
  children,
  help,
}: {
  as?: "h2" | "h3";
  children: ReactNode;
  help: string;
}) {
  return (
    <div className="mb-2 flex items-center gap-1">
      <Tag className="text-sm font-semibold text-gray-800 dark:text-white/90">
        {children}
      </Tag>
      <HelpTooltip content={help} iconSize={14} />
    </div>
  );
}

export default function DashboardView({
  usuarioId,
  inmueblesHabilitado = false,
  pestanas,
}: {
  usuarioId: string;
  inmueblesHabilitado?: boolean;
  /** Pestañas General / Atención, debajo del encabezado. */
  pestanas?: ReactNode;
}) {
  const searchParams = useSearchParams();
  const puede = usePermisos();
  const esAdmin = puede("dashboard.ver");
  const [values, setValues] = useState<DynamicFilterValues>(() => {
    const metaCuentaId = searchParams.get("metaCuentaId");
    const init: DynamicFilterValues = {};
    if (metaCuentaId) init.metaCuentaId = metaCuentaId;
    return init;
  });

  const filtro: FiltroDashboard = {
    campanaId: values.campanaId || undefined,
    conjuntoAnuncioId: values.conjuntoAnuncioId || undefined,
    anuncioId: values.anuncioId || undefined,
    metaCuentaId: values.metaCuentaId || undefined,
    inmuebleId: inmueblesHabilitado
      ? values.inmuebleId || undefined
      : undefined,
    fechaDesde: values.fechaDesde || undefined,
    fechaHasta: values.fechaHasta || undefined,
    tipoLead: values.tipoLead || undefined,
    asignado: values.asignado || undefined,
  };

  const campanasQuery = useQuery<CampanaFiltroOpcion[]>({
    queryKey: queryKeys.metaCampaigns,
    queryFn: () => getCampanasFiltro(),
  });
  const conjuntosQuery = useQuery<ConjuntoAnuncioFiltroOpcion[]>({
    queryKey: queryKeys.metaAdsets,
    queryFn: () => getConjuntosAnunciosFiltro(),
  });
  const anunciosQuery = useQuery<AnuncioFiltroOpcion[]>({
    queryKey: queryKeys.metaAds,
    queryFn: () => getAnunciosFiltro(),
  });
  const cuentasQuery = useQuery<ReferenciaNombrada[]>({
    queryKey: queryKeys.metaAdAccountsFiltro,
    queryFn: () => getCuentasFiltro(),
  });
  const asignablesQuery = useQuery<ReferenciaNombrada[]>({
    queryKey: queryKeys.leadsAsignables,
    queryFn: () => getAsignables(),
    enabled: esAdmin,
  });
  const inmueblesFiltroQuery = useQuery<InmuebleFiltroOption[]>({
    queryKey: queryKeys.inmueblesFiltro,
    queryFn: getInmueblesFiltro,
    enabled: inmueblesHabilitado,
  });

  const kpisQuery = useQuery<DashboardKpis>({
    queryKey: ["dashboard", "kpis", filtro],
    queryFn: () => getDashboardKpis(filtro),
  });
  const seriesQuery = useQuery<DashboardSeries>({
    queryKey: ["dashboard", "series", filtro],
    queryFn: () => getDashboardSeries(filtro),
  });
  const adsKpisQuery = useQuery<KpisPublicitarios>({
    queryKey: ["dashboard", "ads-kpis", filtro],
    queryFn: () => getDashboardAdsKpis(filtro),
  });
  const adsSeriesQuery = useQuery<SeriesPublicitarias>({
    queryKey: ["dashboard", "ads-series", filtro],
    queryFn: () => getDashboardAdsSeries(filtro),
  });
  const embudoQuery = useQuery<EmbudoKpis>({
    queryKey: ["dashboard", "embudo-kpis", filtro],
    queryFn: () => getDashboardEmbudoKpis(filtro),
  });

  // useMemo: el `?? []` crearía un array nuevo por render y rompería los memos que dependen de estos datos.
  const campanasData = useMemo<CampanaFiltroOpcion[]>(() => campanasQuery.data ?? [], [campanasQuery.data]);
  const conjuntosData = useMemo<ConjuntoAnuncioFiltroOpcion[]>(
    () => conjuntosQuery.data ?? [],
    [conjuntosQuery.data],
  );
  const anunciosData = useMemo<AnuncioFiltroOpcion[]>(() => anunciosQuery.data ?? [], [anunciosQuery.data]);
  const cuentasData = useMemo<ReferenciaNombrada[]>(() => cuentasQuery.data ?? [], [cuentasQuery.data]);
  const asignablesData = useMemo<ReferenciaNombrada[]>(() => asignablesQuery.data ?? [], [asignablesQuery.data]);
  const inmueblesFiltroData = useMemo<InmuebleFiltroOption[]>(
    () => inmueblesFiltroQuery.data ?? [],
    [inmueblesFiltroQuery.data],
  );
  const seriesData: DashboardSeries | undefined = seriesQuery.data;
  const adsSeriesData: SeriesPublicitarias | undefined = adsSeriesQuery.data;
  const embudoData: EmbudoKpis | undefined = embudoQuery.data;
  const topInmuebles = seriesData?.porInmueble ?? [];

  const campanasFiltradas = useMemo(() => {
    if (!values.metaCuentaId) return campanasData;
    return campanasData.filter(
      (c) => c.metaCuentaPublicitariaId === values.metaCuentaId,
    );
  }, [campanasData, values.metaCuentaId]);

  const conjuntosFiltrados = useMemo(() => {
    const campanaIds = new Set(campanasFiltradas.map((c) => c.id));
    return conjuntosData.filter((conjunto) => {
      if (values.campanaId) return conjunto.campanaId === values.campanaId;
      if (values.metaCuentaId) return campanaIds.has(conjunto.campanaId);
      return true;
    });
  }, [conjuntosData, campanasFiltradas, values.campanaId, values.metaCuentaId]);

  const anunciosFiltrados = useMemo(() => {
    const conjuntoIds = new Set(conjuntosFiltrados.map((c) => c.id));
    return anunciosData.filter((anuncio) => {
      if (values.conjuntoAnuncioId)
        return anuncio.conjuntoAnuncioId === values.conjuntoAnuncioId;
      if (values.campanaId) {
        return anuncio.campanaId
          ? anuncio.campanaId === values.campanaId
          : conjuntoIds.has(anuncio.conjuntoAnuncioId);
      }
      if (values.metaCuentaId)
        return conjuntoIds.has(anuncio.conjuntoAnuncioId);
      return true;
    });
  }, [
    anunciosData,
    conjuntosFiltrados,
    values.conjuntoAnuncioId,
    values.campanaId,
    values.metaCuentaId,
  ]);

  const fields = useMemo<DynamicFilterFieldDef[]>(
    () => [
      {
        key: "metaCuentaId",
        label: "Cuenta publicitaria",
        type: "select",
        searchable: true,
        placeholder: "Todas",
        searchPlaceholder: "Buscar cuenta...",
        options: cuentasData.map((cuenta) => ({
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
        key: "conjuntoAnuncioId",
        label: "Conjunto",
        type: "select",
        searchable: true,
        placeholder: "Todos",
        searchPlaceholder: "Buscar conjunto...",
        options: conjuntosFiltrados.map((conjunto) => ({
          value: conjunto.id,
          label: conjunto.nombre,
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
      ...(inmueblesHabilitado
        ? ([
            {
              key: "inmuebleId",
              label: "Inmueble",
              type: "select",
              searchable: true,
              placeholder: "Todos",
              searchPlaceholder: "Buscar inmueble...",
              options: inmueblesFiltroData.map((opt) => ({
                value: opt.id,
                label: etiquetaInmuebleFiltro(opt),
              })),
            },
          ] satisfies DynamicFilterFieldDef[])
        : []),
      { key: "fechaDesde", label: "Desde", type: "date" },
      { key: "fechaHasta", label: "Hasta", type: "date" },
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
        key: "asignado",
        label: "Asignación",
        type: "select",
        placeholder: esAdmin ? "Todos" : "Mis leads y sin asignar",
        options: [
          { value: usuarioId, label: "Mis leads" },
          { value: "sin_asignar", label: "Sin asignar" },
          ...(esAdmin
            ? [
                { value: "mios", label: "Míos y pool" },
                ...asignablesData
                  .filter((u) => u.id !== usuarioId)
                  .map((u) => ({ value: u.id, label: u.nombre })),
              ]
            : []),
        ],
      },
    ],
    [
      cuentasData,
      campanasFiltradas,
      conjuntosFiltrados,
      anunciosFiltrados,
      inmueblesFiltroData,
      inmueblesHabilitado,
      asignablesData,
      esAdmin,
      usuarioId,
    ],
  );

  const embudoConDatos =
    embudoData?.porEstado.some((p) => p.total > 0) ?? false;

  return (
    <div data-tour="dashboard-page">
      <PageHeader
        title="Dashboard"
        description="Resumen de leads por periodo y campaña."
      >
        <DynamicFilters
          fields={fields}
          values={values}
          onChange={(next) =>
            setValues((prev) =>
              aplicarCascadaFiltros(prev, next, CASCADA_META_ADS),
            )
          }
        />
      </PageHeader>

      {pestanas}

      {(campanasQuery.isError ||
        conjuntosQuery.isError ||
        anunciosQuery.isError ||
        cuentasQuery.isError) && (
        <div className="mb-4 space-y-2">
          {campanasQuery.isError && <QueryError error={campanasQuery.error} />}
          {conjuntosQuery.isError && (
            <QueryError error={conjuntosQuery.error} />
          )}
          {anunciosQuery.isError && <QueryError error={anunciosQuery.error} />}
          {cuentasQuery.isError && <QueryError error={cuentasQuery.error} />}
        </div>
      )}

      {kpisQuery.isLoading ? (
        <KpiCardsSkeleton />
      ) : kpisQuery.isError ? (
        <QueryError error={kpisQuery.error} />
      ) : (
        kpisQuery.data && (
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
            <MetricCard
              label="Total"
              help={AYUDA.total}
              value={kpisQuery.data.total}
              icon="mdi:account-group"
            />
            <MetricCard
              label="Hoy"
              help={AYUDA.hoy}
              value={kpisQuery.data.hoy}
              icon="mdi:calendar-today"
            />
            <MetricCard
              label="Esta semana"
              help={AYUDA.semana}
              value={kpisQuery.data.semana}
              icon="mdi:calendar-week"
            />
            <MetricCard
              label="Este mes"
              help={AYUDA.mes}
              value={kpisQuery.data.mes}
              icon="mdi:calendar-month"
            />
          </div>
        )
      )}

      {embudoQuery.isLoading ? (
        <EmbudoSkeleton />
      ) : embudoQuery.isError ? (
        <QueryError error={embudoQuery.error} />
      ) : (
        embudoData && (
          <section className="mb-6">
            <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
              Embudo de gestión
            </h2>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
              <MetricCard
                label="Leads en periodo"
                help={AYUDA.leadsPeriodo}
                value={embudoData.total}
                icon="mdi:filter-variant"
              />
              <MetricCard
                label="Tasa de contacto"
                help={AYUDA.tasaContacto}
                value={formatearPorcentaje(embudoData.tasaContacto)}
                icon="mdi:phone-check-outline"
              />
              <MetricCard
                label="Conversión ganado"
                help={AYUDA.conversionGanado}
                value={formatearPorcentaje(embudoData.conversionGanado)}
                icon="mdi:trophy-outline"
              />
              <MetricCard
                label="Cerrados ganados"
                help={AYUDA.cerradosGanados}
                value={embudoData.cerradosGanados}
                icon="mdi:check-decagram-outline"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3">
                <TituloConAyuda as="h3" help={AYUDA.leadsPorEtapa}>
                  Leads por etapa
                </TituloConAyuda>
                {!embudoConDatos ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sin leads en el rango seleccionado.
                  </p>
                ) : (
                  <BarChart
                    categories={embudoData.porEstado.map((p) => p.etiqueta)}
                    data={embudoData.porEstado.map((p) => p.total)}
                    seriesName="Leads"
                    height={260}
                  />
                )}
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3">
                <TituloConAyuda as="h3" help={AYUDA.tiempoEtapa}>
                  Tiempo promedio en etapa
                </TituloConAyuda>
                {!embudoConDatos ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sin datos de historial en el rango.
                  </p>
                ) : (
                  <ul className="max-h-[260px] space-y-1.5 overflow-y-auto">
                    {embudoData.porEstado
                      .filter((p) => p.total > 0 || p.horasPromedio !== null)
                      .map((p) => (
                        <li
                          key={p.estadoGestion}
                          className="flex items-center justify-between gap-2 text-sm text-gray-700 dark:text-gray-300"
                        >
                          <span className="truncate">{p.etiqueta}</span>
                          <span className="shrink-0 tabular-nums text-gray-500 dark:text-gray-400">
                            {formatearHoras(p.horasPromedio)}
                            {p.total > 0 ? (
                              <span className="ms-2 text-xs text-gray-400">
                                ({p.total})
                              </span>
                            ) : null}
                          </span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>

            {embudoData.porTipoLead.length > 1 && (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {embudoData.porTipoLead.map((t) => (
                  <div
                    key={t.tipoLead ?? "null"}
                    className="rounded-xl border border-gray-200 bg-white px-3.5 py-3 dark:border-gray-800 dark:bg-white/3"
                  >
                    <div className="flex items-center gap-0.5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t.etiquetaTipo}
                      </p>
                      <HelpTooltip content={AYUDA.porTipo} iconSize={14} />
                    </div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
                      {t.total.toLocaleString("es-PE")} leads
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Contacto {formatearPorcentaje(t.tasaContacto)} · Ganado{" "}
                      {formatearPorcentaje(t.conversionGanado)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )
      )}

      {adsKpisQuery.isLoading ? (
        <KpiCardsSkeleton className="mb-4" />
      ) : adsKpisQuery.isError ? (
        <QueryError error={adsKpisQuery.error} />
      ) : (
        adsKpisQuery.data &&
        (adsKpisQuery.data.spend === null ? (
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Sin datos de inversión para conjunto/anuncio — Insights solo se
            sincroniza a nivel cuenta o campaña.
          </p>
        ) : adsKpisQuery.data.spend === 0 &&
          adsKpisQuery.data.impressions === 0 ? (
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Sin métricas Meta sincronizadas en este periodo — sincroniza desde
            el perfil de la cuenta publicitaria.
          </p>
        ) : (
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
            <MetricCard
              label="Inversión"
              help={AYUDA.inversion}
              value={formatearMonto(
                adsKpisQuery.data.spend,
                adsKpisQuery.data.moneda,
              )}
              icon="mdi:cash-multiple"
            />
            <MetricCard
              label="CTR"
              help={AYUDA.ctr}
              value={
                adsKpisQuery.data.ctr !== null
                  ? `${adsKpisQuery.data.ctr.toFixed(2)}%`
                  : "—"
              }
              icon="mdi:cursor-default-click-outline"
            />
            <MetricCard
              label="CPC"
              help={AYUDA.cpc}
              value={formatearMonto(
                adsKpisQuery.data.cpc,
                adsKpisQuery.data.moneda,
              )}
              icon="mdi:mouse-outline"
            />
            <MetricCard
              label="CPL"
              help={AYUDA.cpl}
              value={formatearMonto(
                adsKpisQuery.data.cpl,
                adsKpisQuery.data.moneda,
              )}
              icon="mdi:account-cash-outline"
            />
          </div>
        ))
      )}

      {seriesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <ChartPanelSkeleton heightClass="h-[240px]" />
          </div>
          <div className="lg:col-span-2">
            <ChartPanelSkeleton heightClass="h-[240px]" />
          </div>
          <ChartPanelSkeleton />
          <ChartPanelSkeleton />
        </div>
      ) : seriesQuery.isError ? (
        <QueryError error={seriesQuery.error} />
      ) : (
        seriesData && (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3 lg:col-span-2">
              <TituloConAyuda help={AYUDA.leadsPorDia}>
                Leads por día
              </TituloConAyuda>
              {seriesData.porDia.every((p) => p.total === 0) ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Sin leads en el rango seleccionado.
                </p>
              ) : (
                <LineChart
                  categories={seriesData.porDia.map((p) =>
                    formatearFechaCorta(p.fecha),
                  )}
                  data={seriesData.porDia.map((p) => p.total)}
                />
              )}
            </div>

            {adsSeriesData && adsSeriesData.porDia.length > 0 && (
              <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3 lg:col-span-2">
                <TituloConAyuda help={AYUDA.inversionPorDia}>
                  {adsSeriesData.porCuenta && adsSeriesData.porCuenta.length > 1
                    ? "Inversión por día (por cuenta)"
                    : "Inversión por día"}
                </TituloConAyuda>
                {adsSeriesData.porDia.every((p) => p.spend === 0) ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sin inversión sincronizada en el rango seleccionado.
                  </p>
                ) : adsSeriesData.porCuenta &&
                  adsSeriesData.porCuenta.length > 1 ? (
                  <LineChart
                    categories={adsSeriesData.porDia.map((p) =>
                      formatearFechaCorta(p.fecha),
                    )}
                    series={[
                      {
                        name: "Total",
                        data: adsSeriesData.porDia.map((p) => p.spend),
                      },
                      ...adsSeriesData.porCuenta.map((cuenta) => ({
                        name: cuenta.nombre,
                        data: cuenta.porDia.map((p) => p.spend),
                      })),
                    ]}
                    valueFormat="money"
                  />
                ) : (
                  <LineChart
                    categories={adsSeriesData.porDia.map((p) =>
                      formatearFechaCorta(p.fecha),
                    )}
                    data={adsSeriesData.porDia.map((p) => p.spend)}
                    seriesName="Inversión"
                    valueFormat="money"
                  />
                )}
              </div>
            )}

            <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3">
              <TituloConAyuda help={AYUDA.leadsPorCampana}>
                Leads por campaña
              </TituloConAyuda>
              {seriesData.porCampana.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Sin datos en el rango seleccionado.
                </p>
              ) : (
                <BarChart
                  categories={seriesData.porCampana.map((p) => p.nombre)}
                  data={seriesData.porCampana.map((p) => p.total)}
                  horizontal
                />
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3">
              <TituloConAyuda help={AYUDA.leadsPorAnuncio}>
                Leads por anuncio
              </TituloConAyuda>
              {seriesData.porAnuncio.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Sin datos en el rango seleccionado.
                </p>
              ) : (
                <BarChart
                  categories={seriesData.porAnuncio.map((p) => p.nombre)}
                  data={seriesData.porAnuncio.map((p) => p.total)}
                  horizontal
                />
              )}
            </div>

            {inmueblesHabilitado && (
              <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/3 lg:col-span-2">
                <TituloConAyuda help={AYUDA.topInmuebles}>
                  Top inmuebles por interés
                </TituloConAyuda>
                {topInmuebles.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sin leads vinculados a inmuebles en el rango.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <BarChart
                      categories={topInmuebles.map((p) => p.nombre)}
                      data={topInmuebles.map((p) => p.total)}
                      seriesName="Leads"
                      horizontal
                      height={Math.min(
                        360,
                        Math.max(220, topInmuebles.length * 40 + 40),
                      )}
                    />
                    <ul className="max-h-[260px] space-y-1.5 overflow-y-auto">
                      {topInmuebles.map((p, idx) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between gap-2 text-sm text-gray-700 dark:text-gray-300"
                        >
                          <span className="truncate">
                            <span className="me-2 tabular-nums text-gray-400">
                              {idx + 1}.
                            </span>
                            {p.nombre}
                          </span>
                          <span className="shrink-0 tabular-nums text-gray-500 dark:text-gray-400">
                            {p.total.toLocaleString("es-PE")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
