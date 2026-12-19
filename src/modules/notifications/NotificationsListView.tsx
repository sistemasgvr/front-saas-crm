"use client";

import { tdClass, thClass } from "@/src/components/ui/TableCard";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/src/components/tables";
import { Icon } from "@/src/components/ui/Icon";
import ActionButton from "@/src/components/ui/ActionButton";
import Pagination from "@/src/components/ui/Pagination";
import PageHeader from "@/src/components/ui/PageHeader";
import { usePageSize } from "@/src/components/ui/use-page-size";
import { QueryError } from "@/src/components/ui/PageLoader";
import { TableRowsSkeleton } from "@/src/components/ui/skeletons";
import { queryKeys } from "@/src/lib/query/keys";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import { getNotifications } from "./queries";
import { markAllNotificationsReadAction as markAllNotificationsReadActionResult, markNotificationReadAction as markNotificationReadActionResult } from "./actions";
import { resolverRutaNotificacion, type NotificacionItem } from "./types";
import { dismissAllOsNotifications, dismissOsNotificationByTag, dismissWhatsappOsNotification } from "./system-notifications";
import { unwrapServerAction } from "@/src/lib/action-result";
const markAllNotificationsReadAction = unwrapServerAction(markAllNotificationsReadActionResult);
const markNotificationReadAction = unwrapServerAction(markNotificationReadActionResult);


function formatearFecha(iso: string) {
  return new Date(iso).toLocaleString("es-PE", { timeZone: "America/Lima", dateStyle: "short", timeStyle: "short" });
}

export default function NotificationsListView() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = usePageSize();
  const cambiarPageSize = (next: number) => {
    setPageSize(next);
    setPage(1);
  };
  const router = useRouter();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.notifications({ page, pageSize }),
    queryFn: () => getNotifications(page, pageSize),
  });

  const marcarLeida = useAppMutation({
    mutationFn: (id: string) => markNotificationReadAction(id),
    invalidateKeys: [queryKeys.notificationsAll, queryKeys.notificationsUnreadCount],
  });

  function abrirNotificacion(item: NotificacionItem) {
    if (!item.leida) marcarLeida.mutate(item.id);
    const conversacionId =
      item.payload && typeof item.payload.whatsappConversacionId === "string"
        ? item.payload.whatsappConversacionId
        : null;
    if (
      (item.tipo === "WHATSAPP_MENSAJE" || conversacionId) &&
      conversacionId
    ) {
      dismissWhatsappOsNotification(conversacionId);
    } else {
      dismissOsNotificationByTag(item.id);
    }
    const ruta = resolverRutaNotificacion(item.payload, item.tipo);
    if (ruta) router.push(ruta);
  }

  return (
    <div data-tour="notifications-page">
      <PageHeader
        title="Notificaciones"
        description="Avisos de leads, mensajes y actividades de tu equipo."
      >
        <ActionButton
          action={async () => {
            await markAllNotificationsReadAction();
            dismissAllOsNotifications();
          }}
          successMessage="Notificaciones marcadas como leídas"
          loadingText="Marcando…"
          variant="outline"
          size="sm"
          invalidateKeys={[queryKeys.notificationsAll, queryKeys.notificationsUnreadCount]}
        >
          Marcar todas como leídas
        </ActionButton>
      </PageHeader>

      {isLoading ? (
        <TableRowsSkeleton rows={8} cols={3} />
      ) : isError ? (
        <QueryError error={error} />
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
            <div className="max-w-full overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/5">
                  <TableRow>
                    <TableCell isHeader className={thClass}>
                      Notificación
                    </TableCell>
                    <TableCell isHeader className={thClass}>
                      Fecha
                    </TableCell>
                    <TableCell isHeader className={thClass}>
                      Estado
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                  {data?.data.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-5 py-8 text-center text-sm text-gray-500">
                        No hay notificaciones.
                      </td>
                    </tr>
                  )}
                  {(data?.data ?? []).map((item) => (
                    <TableRow
                      key={item.id}
                      onClick={() => abrirNotificacion(item)}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-white/3"
                    >
                      <TableCell className="px-5 py-4 sm:px-6">
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">{item.titulo}</p>
                        <p className="text-xs text-gray-500">{item.mensaje}</p>
                        {item.tipo === "WHATSAPP_MENSAJE" && (item.cantidadNoLeidas ?? 0) > 1 && (
                          <p className="text-xs font-medium text-brand-500">
                            {item.cantidadNoLeidas} mensajes sin leer
                          </p>
                        )}
                      </TableCell>
                      <TableCell className={tdClass}>
                        {formatearFecha(item.fechaCreacion)}
                      </TableCell>
                      <TableCell className="px-5 py-4 sm:px-6">
                        {item.leida ? (
                          <span className="text-xs text-gray-400">Leída</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-500">
                            <Icon name="mdi:circle" size={8} />
                            Nueva
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {data && (
              <div className="px-5 py-4">
                <Pagination
                  page={data.page}
                  pageSize={data.pageSize}
                  total={data.total}
                  totalPages={data.totalPages}
                  onPageChange={setPage}
                  onPageSizeChange={cambiarPageSize}
                  itemLabel="notificaciones"
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
