"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Button from "@/src/components/ui/button/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/tailadmin/dropdown";
import { ScrollArea } from "@/src/components/tailadmin/scroll-area";
import { BellIcon, XIcon } from "@/src/components/tailadmin/icons";
import Avatar from "@/src/components/ui/avatar/Avatar";
import { ListItemSkeleton } from "@/src/components/ui/skeletons";
import { queryKeys } from "@/src/lib/query/keys";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import { useNotificationsSocket } from "./useNotificationsSocket";
import { getNotifications, getUnreadCount } from "./queries";
import { markNotificationReadAction as markNotificationReadActionResult } from "./actions";
import { resolverRutaNotificacion, type NotificacionItem } from "./types";
import { dismissOsNotificationByTag, dismissWhatsappOsNotification } from "./system-notifications";
import { unwrapServerAction } from "@/src/lib/action-result";
const markNotificationReadAction = unwrapServerAction(markNotificationReadActionResult);


function formatearFecha(iso: string) {
  return new Date(iso).toLocaleString("es-PE", { timeZone: "America/Lima", dateStyle: "short", timeStyle: "short" });
}

interface NotificationBellProps {
  organizacionId: string;
}

export default function NotificationBell({ organizacionId }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useNotificationsSocket(Boolean(organizacionId));

  const unreadQuery = useQuery({
    queryKey: queryKeys.notificationsUnreadCount,
    queryFn: () => getUnreadCount(),
  });
  const listQuery = useQuery({
    queryKey: queryKeys.notifications({ page: 1 }),
    queryFn: () => getNotifications(1),
    enabled: isOpen,
  });

  const marcarLeida = useAppMutation({
    mutationFn: (id: string) => markNotificationReadAction(id),
    invalidateKeys: [queryKeys.notificationsAll, queryKeys.notificationsUnreadCount],
  });

  const unreadCount = unreadQuery.data?.count ?? 0;
  const items = (listQuery.data?.data ?? []).slice(0, 10);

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
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon-lg" className="relative" aria-label="Notificaciones">
            {unreadCount > 0 && (
              <span className="absolute -inset-e-1 -top-1 z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
            <BellIcon className="size-auto!" />
          </Button>
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="w-87.5 max-w-[calc(100vw-1.5rem)] overflow-hidden p-3 sm:w-90.25"
      >
        <div className="flex items-center justify-between pb-3">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Notificaciones</h5>
          <Button variant="ghost" size="icon-xs" onClick={() => setIsOpen(false)} aria-label="Cerrar">
            <XIcon className="size-5" />
          </Button>
        </div>

        <DropdownMenuSeparator className="my-0" />

        {listQuery.isLoading ? (
          <ListItemSkeleton count={4} />
        ) : items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">Sin notificaciones.</p>
        ) : (
          <ScrollArea viewportClassName="max-h-96">
            <div className="flex flex-col pe-2">
              {items.map((item) => (
                <Fragment key={item.id}>
                  <DropdownMenuItem onClick={() => abrirNotificacion(item)} className="items-start p-3">
                    <Avatar name={item.titulo} icon="mdi:account-plus-outline" size="md" />
                    <span className="min-w-0 flex-1 font-normal">
                      <span className="block text-sm font-medium text-gray-800 dark:text-white/90">
                        {item.titulo}
                        {!item.leida && <span className="ms-2 inline-block size-2 rounded-full bg-brand-500" />}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-gray-500 dark:text-gray-400">
                        {item.mensaje}
                      </span>
                      {item.tipo === "WHATSAPP_MENSAJE" && (item.cantidadNoLeidas ?? 0) > 1 && (
                        <span className="mt-0.5 block text-xs font-medium text-brand-500 dark:text-brand-400">
                          {item.cantidadNoLeidas} mensajes sin leer
                        </span>
                      )}
                      <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                        {formatearFecha(item.fechaCreacion)}
                      </span>
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-0.5 last-of-type:hidden" />
                </Fragment>
              ))}
            </div>
          </ScrollArea>
        )}

        <Button href="/notifications" variant="outline" size="sm" className="mt-3 w-full" onClick={() => setIsOpen(false)}>
          Ver todas
        </Button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
