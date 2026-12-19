"use client";

import { fechaRelativaLima } from "@/src/lib/lima-datetime";
import SearchInput from "@/src/components/form/input/SearchInput";
import type { MeResponse } from "@/src/lib/auth";
import AsignadoInactivoAviso from "@/src/components/ui/AsignadoInactivoAviso";
import Pagination from "@/src/components/ui/Pagination";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Avatar from "@/src/components/ui/avatar/Avatar";
import EmptyState from "@/src/components/ui/EmptyState";
import DynamicFilters from "@/src/components/ui/filters/DynamicFilters";
import { countActiveFilters, type DynamicFilterFieldDef, type DynamicFilterValues } from "@/src/components/ui/filters/types";
import { usePermisos } from "@/src/context/PermisosContext";
import { getAsignables } from "@/src/modules/leads/queries";
import { useOpcionesEstadoGestion } from "@/src/modules/leads/use-pipeline-meta";
import type { ReferenciaNombrada } from "@/src/modules/leads/types";
import { Icon } from "@/src/components/ui/Icon";
import { QueryError } from "@/src/components/ui/PageLoader";
import { Skeleton } from "@/src/components/ui/Skeleton";
import { queryKeys } from "@/src/lib/query/keys";
import { intervaloDeRespaldo } from "@/src/stores/tiempo-real.store";
import OrigenLeadBadge from "@/src/modules/leads/OrigenLeadBadge";
import { textoWhatsAppPlano } from "./texto-whatsapp-plano";
import { etiquetaConversacion } from "./etiqueta-conversacion";
import { ControlBadge } from './ChatControlPanel';
import { useChatBorradores } from "./chat-borradores";
import { getChatsPage, type FiltrosChats } from "./queries";

const INTERVALO_REFRESCO_MS = 45_000;

type Rol = MeResponse["rol"];

function ChatsListSkeleton() {
  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-800" role="status" aria-label="Cargando chats">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5">
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-10" />
            </div>
            <Skeleton className="h-3 w-3/4 max-w-[180px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Lista de conversaciones tipo WhatsApp Web — vive en el layout de /chats,
 * así se mantiene montada (sin recargar) al navegar entre conversaciones. */
export default function ChatsSidebar({ rol: _rol, usuarioId }: { rol: Rol; usuarioId: string }) {
  const [page, setPage] = useState(1);
  const pathname = usePathname();
  const activeId = pathname.match(/^\/chats\/([^/]+)/)?.[1];
  // "Solo míos" ahora es la opción "Mis chats" del filtro Asesor.
  const asignadoFiltro = "todos" as const;
  const [busqueda, setBusqueda] = useState("");
  const busquedaDeferred = useDeferredValue(busqueda);
  const borradores = useChatBorradores();
  const draftIds = Object.entries(borradores)
    .filter(([, value]) => busquedaDeferred.trim() && value?.toLowerCase().includes(busquedaDeferred.trim().toLowerCase()))
    .map(([id]) => id).slice(0, 100).join(",");
  const puede = usePermisos();
  const veTodos = puede("chats.ver_todos");
  const [filtros, setFiltros] = useState<DynamicFilterValues>({});
  const asesoresQuery = useQuery({
    queryKey: queryKeys.leadsAsignables,
    queryFn: getAsignables,
    // /leads/asignables exige leads.ver_todos o leads.asignar.
    enabled: veTodos && (puede("leads.ver_todos") || puede("leads.asignar")),
    staleTime: 60_000,
  });
  const opcionesPipeline = useOpcionesEstadoGestion();
  const campos = useMemo<DynamicFilterFieldDef[]>(
    () => [
      {
        key: "asesor",
        label: "Asesor",
        type: "select",
        searchable: veTodos,
        placeholder: "Todos",
        searchPlaceholder: "Buscar asesor...",
        options: [
          { value: usuarioId, label: "Mis chats" },
          { value: "sin_asignar", label: "Sin asignar" },
          // Elegir a otro asesor solo con "Ver chats de todo el equipo" (el backend lo vuelve a validar).
          ...(veTodos
            ? (asesoresQuery.data ?? [])
                .filter((u: ReferenciaNombrada) => u.id !== usuarioId)
                .map((u: ReferenciaNombrada) => ({ value: u.id, label: u.nombre }))
            : []),
        ],
      },
      { key: "desde", label: "Último mensaje desde", type: "datetime" },
      { key: "hasta", label: "Último mensaje hasta", type: "datetime" },
      {
        key: "lectura",
        label: "Lectura",
        type: "select",
        placeholder: "Todos",
        options: [
          { value: "no_leidos", label: "No leídos" },
          { value: "leidos", label: "Leídos" },
        ],
      },
      { key: "estadoGestion", label: "Pipeline", type: "select", placeholder: "Todos", options: opcionesPipeline },
      {
        key: "orden",
        label: "Ordenar por",
        type: "select",
        placeholder: "Más recientes",
        options: [
          { value: "antiguos", label: "Más antiguos" },
          { value: "no_leidos", label: "No leídos primero" },
        ],
      },
    ],
    [veTodos, asesoresQuery.data, opcionesPipeline, usuarioId],
  );
  const filtrosActivos = countActiveFilters(filtros) > 0;
  const chatsQuery = useQuery({
    queryKey: [...queryKeys.whatsappChatsList(asignadoFiltro), { page, q: busquedaDeferred, draftIds, filtros }],
    queryFn: () => getChatsPage(asignadoFiltro, page, busquedaDeferred, draftIds, filtros as FiltrosChats),
    refetchInterval: () => intervaloDeRespaldo(INTERVALO_REFRESCO_MS),
  });

  const chatsFiltrados = chatsQuery.data?.data ?? [];

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <div className="mb-1 min-w-0">
          <h1 className="text-sm font-semibold text-gray-800 dark:text-white/90">Chats</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">WhatsApp de tus leads</p>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <SearchInput
            compact
            value={busqueda}
            onChange={(value) => { setPage(1); setBusqueda(value); }}
            placeholder="Buscar un chat"
            aria-label="Buscar un chat"
            className="min-w-0 flex-1"
          />
          <DynamicFilters
            compact
            fields={campos}
            values={filtros}
            onChange={(next) => { setPage(1); setFiltros(next); }}
          />
        </div>
      </div>

      <div className="thin-scrollbar flex-1 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]">
        {chatsQuery.isLoading ? (
          <ChatsListSkeleton />
        ) : chatsQuery.isError ? (
          <QueryError error={chatsQuery.error} onRetry={() => void chatsQuery.refetch()} />
        ) : chatsQuery.data?.data.length === 0 && filtrosActivos ? (
          <div className="p-4">
            <EmptyState
              icon="mdi:filter-off-outline"
              title="Sin resultados"
              description="No hay chats con estos filtros. Prueba quitando alguno."
            />
          </div>
        ) : chatsQuery.data?.data.length === 0 && !busquedaDeferred.trim() ? (
          <div className="p-4">
            <EmptyState
              icon="mdi:whatsapp"
              title="Sin conversaciones"
              description="Cuando un lead te escriba, o inicies un chat desde su ficha, aparecerá acá."
            />
          </div>
        ) : chatsFiltrados.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="mdi:magnify"
              title="Sin resultados"
              description={`No hay chats que coincidan con "${busquedaDeferred.trim()}".`}
            />
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {chatsFiltrados.map((chat) => {
              const nombre = etiquetaConversacion(chat);
              const activo = chat.id === activeId;
              const asesor = chat.lead?.asignado?.nombre?.trim() || null;
              // Como WhatsApp: el borrador solo se ve en la lista si NO estás en ese chat.
              const borrador = activo ? undefined : borradores[chat.id]?.trim() || undefined;
              return (
                <Link
                  key={chat.id}
                  href={`/chats/${chat.id}`}
                  className={`flex min-h-[64px] items-center gap-3 px-4 py-3.5 transition active:bg-gray-100 dark:active:bg-white/4 ${
                    activo
                      ? "bg-brand-50 dark:bg-brand-500/10"
                      : "hover:bg-gray-50 dark:hover:bg-white/2"
                  }`}
                >
                  <Avatar name={nombre} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                          {nombre}
                        </p>

                        {asesor ? (
                          <span
                            className="max-w-[7rem] shrink-0 truncate rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-white/10 dark:text-gray-300"
                            title={asesor}
                          >
                            {asesor}
                          </span>
                        ) : chat.lead ? (
                          <span className="shrink-0 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                            Libre
                          </span>
                        ) : null}
                        <AsignadoInactivoAviso asignado={chat.lead?.asignado} />
                        {chat.lead?.origen ? (
                          <OrigenLeadBadge origen={chat.lead.origen} soloIcono className="shrink-0" />
                        ) : null}
                      </div>
                      <span className="shrink-0 text-xs text-gray-400">
                        {fechaRelativaLima(chat.ultimoMensajeEn)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {borrador ? (
                        <p className="truncate text-xs text-teal-600 dark:text-teal-400">
                          <span className="font-medium">Borrador:</span> {borrador}
                        </p>
                      ) : (
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {chat.ultimoMensajeTexto
                            ? textoWhatsAppPlano(chat.ultimoMensajeTexto)
                            : "Sin mensajes"}
                        </p>
                      )}
                      {chat.noLeidos > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 px-1.5 text-xs font-medium text-white">
                          {chat.noLeidos}
                        </span>
                      )}
                    </div>
                    <div className="mt-1"><ControlBadge modo={chat.modoAtencion} asignado={!!chat.lead?.asignadoUsuarioId} /></div>
                    {!chat.lead && (
                      <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-amber-500">
                        <Icon name="mdi:account-question-outline" size={12} />
                        Sin lead
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      {chatsQuery.isSuccess && <Pagination {...chatsQuery.data!} onPageChange={setPage} compact itemLabel="chats" className="shrink-0 border-t border-gray-100 px-3 py-1.5 dark:border-gray-800" />}
    </div>
  );
}
