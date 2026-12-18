"use client";

import Avatar from "@/src/components/ui/avatar/Avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/components/tailadmin/dropdown";
import { ChevronDownIcon, GearIcon, LogOutIcon, UserCircleIcon } from "@/src/components/tailadmin/icons";
import { logoutAction } from "@/src/modules/auth/actions";
import { unsubscribePushAction as unsubscribePushActionResult } from "@/src/modules/notifications/actions";
import { desactivarSuscripcionPushLocal } from "@/src/modules/notifications/web-push";
import { Spinner } from "@/src/components/ui/Spinner";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import Link from "next/link";
import { unwrapServerAction } from "@/src/lib/action-result";
const unsubscribePushAction = unwrapServerAction(unsubscribePushActionResult);


interface UserMenuProps {
  nombre: string;
  email: string;
  profileHref: string;
  settingsHref?: string;
}

export default function UserMenu({ nombre, email, profileHref, settingsHref }: UserMenuProps) {
  const logout = useAppMutation({
    mutationFn: async () => {
      await desactivarSuscripcionPushLocal({ removeOnServer: unsubscribePushAction });
      await logoutAction();
      // Recarga completa a propósito: limpia cachés y sockets de la sesión.
      window.location.assign(new URL("/login", window.location.origin));
      await new Promise<never>(() => {});
    },
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group/user-menu flex min-w-0 items-center text-gray-700 dark:text-gray-400">
        <span className="me-3">
          <Avatar name={nombre} size="lg" />
        </span>
        <span className="me-1 block max-w-40 truncate text-sm font-medium">{nombre}</span>
        <ChevronDownIcon className="size-5 shrink-0 text-gray-500 duration-200 group-data-popup-open/user-menu:rotate-180 dark:text-gray-400" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={12} className="w-65 p-3">
        <div className="px-3 py-2">
          <span className="block truncate text-sm font-medium text-gray-700 dark:text-gray-400">{nombre}</span>
          <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">{email}</span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href={profileHref} />}>
          <UserCircleIcon className="size-6" />
          Perfil
        </DropdownMenuItem>
        {settingsHref && (
          <DropdownMenuItem render={<Link href={settingsHref} />}>
            <GearIcon className="size-6" />
            Configuración
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          closeOnClick={false}
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          {logout.isPending ? <Spinner size={20} /> : <LogOutIcon />}
          {logout.isPending ? "Cerrando sesión…" : "Cerrar sesión"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
