"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SidebarInset } from "@/src/components/tailadmin/sidebar";
import { cn } from "@/src/lib/cn";
import NotificationPermissionGate from "@/src/modules/notifications/NotificationPermissionGate";

/** Área de contenido de TailAdmin. Los chats ocupan toda la pantalla en móvil. */
export default function AppShell({ header, children }: { header: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const esChats = pathname === "/chats" || pathname.startsWith("/chats/");

  return (
    <SidebarInset
      className={cn(
        // Móvil: panel fijo al viewport visible. Evita el corte del header que
        // provoca h-dvh + overflow en Safari/Chrome iOS.
        esChats &&
          "max-md:fixed max-md:inset-0 max-md:z-30 max-md:overflow-hidden max-md:overscroll-none max-md:bg-white max-md:dark:bg-gray-900",
      )}
    >
      <NotificationPermissionGate />
      {header}
      <div
        className={cn(
          "mx-auto w-full max-w-(--breakpoint-2xl)",
          esChats ? "flex min-h-0 flex-1 flex-col overflow-hidden p-0 md:p-6" : "p-4 md:p-6",
        )}
      >
        {children}
      </div>
    </SidebarInset>
  );
}
