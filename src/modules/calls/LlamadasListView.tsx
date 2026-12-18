"use client";

import MetricCard from "@/src/components/common/MetricCard";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Pagination from "@/src/components/ui/Pagination";
import { usePageSize } from "@/src/components/ui/use-page-size";
import Badge from "@/src/components/ui/badge/Badge";
import EmptyState from "@/src/components/ui/EmptyState";
import MobileCard, { desktopTableClass, mobileCardsClass } from "@/src/components/ui/MobileCard";
import TableAction from "@/src/components/ui/TableAction";
import TableCard, { tbodyClass, tdClass, tdPrimaryClass, thClass, thClassEnd, theadClass } from "@/src/components/ui/TableCard";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/src/components/tables";
import { Icon } from "@/src/components/ui/Icon";
import PageHeader from "@/src/components/ui/PageHeader";
import { PageLoader, QueryError } from "@/src/components/ui/PageLoader";
import Input from "@/src/components/form/input/InputField";
import Label from "@/src/components/form/Label";
import Select from "@/src/components/form/Select";
import { queryKeys } from "@/src/lib/query/keys";
import { getAsignables } from "@/src/modules/leads/queries";
import { getMetricasLlamadas, listarLlamadas } from "./queries";
import {
  etiquetaResultado,
  formatearDuracionSeg,
  type ListarLlamadasFiltro,
} from "./types";

function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-PE", {
    timeZone: "America/Lima",
    dateStyle: "short",
    timeStyle: "short",
  });
}

const RESULTADO_OPTS = [
  { value: "", label: "Todos los resultados" },
  { value: "CONTESTADA", label: "Contestada" },
  { value: "NO_CONTESTADA", label: "Perdida" },
  { value: "RECHAZADA", label: "Rechazada" },
  { value: "OCUPADO", label: "Ocupado" },
  { value: "FALLIDA", label: "Fallida" },
];

function colorResultado(resultado?: string | null): "success" | "warning" | "error" | "light" {
  const r = (resultado ?? "").toUpperCase();
  if (r === "CONTESTADA") return "success";
  if (r === "NO_CONTESTADA" || r === "OCUPADO") return "warning";
  if (r === "RECHAZADA" || r === "FALLIDA") return "error";
  return "light";
}

function DireccionLlamada({ direccion }: { direccion: string }) {
  const saliente = direccion === "SALIENTE";
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon name={saliente ? "mdi:phone-outgoing" : "mdi:phone-incoming"} size={16} />
      {saliente ? "Saliente" : "Entrante"}
    </span>
  );
}

function EnlacesLlamada({ llamada }: { llamada: { conversacionId?: string | null; leadId?: string | null } }) {
  return (
    <>
      {llamada.conversacionId ? (
        <TableAction href={`/chats/${llamada.conversacionId}`} icon="mdi:whatsapp" label="Ver chat" />
      ) : null}
      {llamada.leadId ? (
        <TableAction href={`/leads/${llamada.leadId}`} icon="mdi:account-outline" label="Ver lead" />
      ) : null}
    </>
  );
}

export default function LlamadasListView() {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [resultado, setResultado] = useState("");
  const [asesorId, setAsesorId] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const cambiarPageSize = (next: number) => {
    setPageSize(next);
    setPage(1);
  };

  const filtro: ListarLlamadasFiltro = useMemo(
    () => ({
      desde: desde ? new Date(desde).toISOString() : undefined,
      hasta: hasta ? new Date(`${hasta}T23:59:59`).toISOString() : undefined,
      resultado: resultado || undefined,
      asesorId: asesorId || undefined,
      page,
      pageSize,
    }),
    [desde, hasta, resultado, asesorId, page, pageSize],
  );

  const listQuery = useQuery({
    queryKey: queryKeys.whatsappCallsList(filtro),
    queryFn: () => listarLlamadas(filtro),
  });

  const metricasQuery = useQuery({
    queryKey: queryKeys.whatsappCallMetricas,
    queryFn: () =>
      getMetricasLlamadas({
        desde: filtro.desde,
        hasta: filtro.hasta,
      }),
  });

  const asesoresQuery = useQuery({
    queryKey: queryKeys.leadsAsignables,
    queryFn: getAsignables,
    staleTime: 60_000,
  });

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = listQuery.data?.totalPages ?? 1;
  const metricas = metricasQuery.data;
  const paginacion = (
    <Pagination page={page} pageSize={listQuery.data?.pageSize ?? pageSize} total={total} totalPages={totalPages}
      onPageChange={setPage} onPageSizeChange={cambiarPageSize} itemLabel="llamadas" />
  );

  return (
    <div data-tour="calls-page" className="space-y-6">
      <PageHeader
        title="Llamadas"
        description="Historial de llamadas de WhatsApp Business de la organización."
      />

      {metricas ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
          {[
            { label: "Total", value: metricas.total, icon: "mdi:phone" },
            { label: "Contestadas", value: metricas.contestadas, icon: "mdi:phone-check" },
            { label: "Perdidas", value: metricas.perdidas, icon: "mdi:phone-missed" },
            {
              label: "Duración media",
              value: formatearDuracionSeg(metricas.duracionMediaSeg),
              icon: "mdi:timer-outline",
            },
          ].map((c) => (
            <MetricCard key={c.label} {...c} />
          ))}
        </div>
      ) : null}

      <div data-tour="calls-filters" className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Label>Desde</Label>
          <Input
            type="date"
            value={desde}
            onChange={(e) => {
              setPage(1);
              setDesde(e.target.value);
            }}
          />
        </div>
        <div>
          <Label>Hasta</Label>
          <Input
            type="date"
            value={hasta}
            onChange={(e) => {
              setPage(1);
              setHasta(e.target.value);
            }}
          />
        </div>
        <div>
          <Label>Resultado</Label>
          <Select
            options={RESULTADO_OPTS}
            value={resultado}
            onChange={(v) => {
              setPage(1);
              setResultado(v);
            }}
          />
        </div>
        <div>
          <Label>Asesor</Label>
          <Select
            options={[
              { value: "", label: "Todos" },
              ...(asesoresQuery.data ?? []).map((a) => ({
                value: a.id,
                label: a.nombre,
              })),
            ]}
            value={asesorId}
            onChange={(v) => {
              setPage(1);
              setAsesorId(v);
            }}
          />
        </div>
      </div>

      {listQuery.isLoading ? (
        <PageLoader />
      ) : listQuery.isError ? (
        <QueryError error={listQuery.error} onRetry={() => void listQuery.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon="mdi:phone-outline"
          title="Sin llamadas"
          description="Cuando recibas o realices llamadas por WhatsApp aparecerán aquí."
        />
      ) : (
        <>
          <div className={mobileCardsClass}>
            {items.map((l) => (
              <MobileCard
                key={l.id}
                header={
                  <>
                    <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                      {l.nombreContacto || l.waId || "—"}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{formatearFecha(l.inicioEn)}</p>
                  </>
                }
                aside={
                  <Badge color={colorResultado(l.resultado)} size="sm">
                    {etiquetaResultado(l.resultado, l.estado)}
                  </Badge>
                }
                fields={[
                  { label: "Dirección", value: <DireccionLlamada direccion={l.direccion} /> },
                  { label: "Duración", value: formatearDuracionSeg(l.duracionSeg) },
                ]}
                actions={l.conversacionId || l.leadId ? <EnlacesLlamada llamada={l} /> : undefined}
              />
            ))}
            {paginacion}
          </div>
          <div className={desktopTableClass}>
            <TableCard footer={paginacion}>
              <Table>
                <TableHeader className={theadClass}>
                  <TableRow>
                    <TableCell isHeader className={thClass}>Contacto</TableCell>
                    <TableCell isHeader className={thClass}>Fecha</TableCell>
                    <TableCell isHeader className={thClass}>Dirección</TableCell>
                    <TableCell isHeader className={thClass}>Resultado</TableCell>
                    <TableCell isHeader className={thClass}>Duración</TableCell>
                    <TableCell isHeader className={thClassEnd}>Enlace</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className={tbodyClass}>
                  {items.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className={tdPrimaryClass}>
                        <span className="block max-w-48 truncate text-sm font-medium text-gray-800 dark:text-white/90">
                          {l.nombreContacto || l.waId || "—"}
                        </span>
                      </TableCell>
                      <TableCell className={`${tdClass} whitespace-nowrap`}>{formatearFecha(l.inicioEn)}</TableCell>
                      <TableCell className={tdClass}>
                        <DireccionLlamada direccion={l.direccion} />
                      </TableCell>
                      <TableCell className={tdClass}>
                        <Badge color={colorResultado(l.resultado)} size="sm">
                          {etiquetaResultado(l.resultado, l.estado)}
                        </Badge>
                      </TableCell>
                      <TableCell className={tdClass}>{formatearDuracionSeg(l.duracionSeg)}</TableCell>
                      <TableCell className={tdClass}>
                        <div className="flex justify-end gap-1">
                          {l.conversacionId || l.leadId ? <EnlacesLlamada llamada={l} /> : "—"}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableCard>
          </div>
        </>
      )}
    </div>
  );
}
