"use client";

import { useState } from "react";
import { ThemeToggleButton } from "@/src/components/common/ThemeToggleButton";
import AppLogo from "@/src/components/ui/AppLogo";
import NotificationBell from "@/src/modules/notifications/NotificationBell";
import CallProvider from "@/src/modules/calls/CallProvider";
import { usePermisos } from "@/src/context/PermisosContext";
import Button from "@/src/components/ui/button/Button";
import { HorizontalDotsIcon, MenuTwoIcon, XIcon } from "@/src/components/tailadmin/icons";
import { useSidebar } from "@/src/components/tailadmin/sidebar";
import { cn } from "@/src/lib/cn";
import GuideLauncher from "@/src/modules/guides/GuideLauncher";
import UserMenu from "./UserMenu";

interface HeaderProps {
  nombre: string;
  email: string;
  organizacionId?: string;
  organizacionNombre?: string;
  organizacionLogoUrl?: string | null;
  profileHref: string;
  settingsHref?: string;
  homeHref?: string;
}

export default function Header({
  nombre,
  email,
  organizacionId,
  organizacionNombre,
  organizacionLogoUrl,
  profileHref,
  settingsHref,
  homeHref = "/dashboard",
}: HeaderProps) {
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
  const usaLlamadas = usePermisos()("llamadas.usar");
  const { openMobile, toggleSidebar } = useSidebar();

  return (
    <header
      data-tour="app-header"
      className="sticky top-0 z-50 flex w-full shrink-0 border-gray-200 bg-white xl:border-b dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="flex grow flex-col items-center justify-between xl:flex-row xl:px-6">
        <div className="flex w-full items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 sm:gap-4 xl:justify-normal xl:border-b-0 xl:px-0 xl:py-4 dark:border-gray-800">
          <Button
            variant="outline"
            size="icon"
            className="text-gray-500 lg:size-11 dark:text-gray-400"
            onClick={toggleSidebar}
            aria-label="Alternar menú"
          >
            {openMobile ? <XIcon className="size-6" /> : <MenuTwoIcon className="size-auto! rtl:-scale-x-100" />}
          </Button>

          <div className="xl:hidden">
            <AppLogo
              logoUrl={organizacionLogoUrl}
              organizationName={organizacionNombre}
              href={homeHref}
              variant="full"
              width={140}
              height={32}
              className="max-h-8 w-auto"
            />
          </div>

          <div className="flex items-center gap-1">
            <GuideLauncher />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setApplicationMenuOpen((prev) => !prev)}
              aria-label="Abrir menú"
              aria-expanded={isApplicationMenuOpen}
              className="text-gray-700 xl:hidden dark:text-gray-400"
            >
              <HorizontalDotsIcon />
            </Button>
          </div>
        </div>

        <div
          className={cn(
            "w-full items-center justify-between gap-4 px-5 py-4 shadow-theme-md xl:flex xl:justify-end xl:px-0 xl:shadow-none",
            isApplicationMenuOpen ? "flex" : "hidden",
          )}
        >
          <div className="flex items-center gap-2 2xsm:gap-3">
            {organizacionNombre && (
              <span className="hidden text-sm font-medium text-gray-500 sm:block dark:text-gray-400">
                {organizacionNombre}
              </span>
            )}
            <ThemeToggleButton />
            {organizacionId && <NotificationBell organizacionId={organizacionId} />}
            {organizacionId && <CallProvider enabled={usaLlamadas} />}
          </div>
          <UserMenu nombre={nombre} email={email} profileHref={profileHref} settingsHref={settingsHref} />
        </div>
      </div>
    </header>
  );
}
