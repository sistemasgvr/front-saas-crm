"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import Badge from "@/src/components/ui/badge/Badge";
import { Icon } from "@/src/components/ui/Icon";
import { DropdownMenuItem } from "@/src/components/tailadmin/dropdown";
import TableAction from "@/src/components/ui/TableAction";
import { queryKeys } from "@/src/lib/query/keys";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import { solicitarPermisoLlamadaAction as solicitarPermisoLlamadaActionResult } from "./actions";
import { iniciarLlamadaSalienteDesdeUi } from "./CallProvider";
import { getCapacidadCalling, getPermisoLlamada } from "./queries";
import { unwrapServerAction } from "@/src/lib/action-result";
const solicitarPermisoLlamadaAction = unwrapServerAction(solicitarPermisoLlamadaActionResult);


function badgePermiso(status?: string | null, puede?: boolean) {
  if (puede) {
    const upper = (status ?? "").toUpperCase();
    if (upper === "TEMPORARY") {
      return { color: "warning" as const, label: "Permiso temporal" };
    }
    return { color: "success" as const, label: "Puede llamar" };
  }
  return { color: "light" as const, label: "Sin permiso" };
}

interface ChatCallControlsProps {
  conversacionId: string;
  nombreContacto?: string | null;
  waId?: string | null;
  leadId?: string | null;
  /** Render desktop icon button */
  variant?: "icon" | "menu";
  onMenuClose?: () => void;
  puedeSolicitar?: boolean;
  beforeSolicitar?: () => Promise<void>;
}

export function ChatCallControls({
  conversacionId,
  nombreContacto,
  waId,
  leadId,
  variant = "icon",
  onMenuClose,
  puedeSolicitar = true,
  beforeSolicitar,
}: ChatCallControlsProps) {
  const [llamando, setLlamando] = useState(false);

  const capacidadQuery = useQuery({
    queryKey: queryKeys.whatsappCallCapacidad,
    queryFn: getCapacidadCalling,
    staleTime: 60_000,
  });

  const permisoQuery = useQuery({
    queryKey: queryKeys.whatsappCallPermiso(conversacionId),
    queryFn: () => getPermisoLlamada({ conversacionId }),
    enabled: Boolean(capacidadQuery.data?.disponible),
    staleTime: 30_000,
  });

  const solicitar = useAppMutation({
    beforeMutation: beforeSolicitar,
    mutationFn: () => solicitarPermisoLlamadaAction({ conversacionId }),
    successMessage: "Solicitud de permiso enviada",
    invalidateKeys: [queryKeys.whatsappCallPermiso(conversacionId)],
    silent: true,
  });

  const capacidad = capacidadQuery.data;
  if (!capacidad?.disponible && !capacidad?.tieneLineaCalling) {
    return null;
  }
  if (!capacidad?.disponible) {
    return null;
  }

  const permiso = permisoQuery.data;
  const badge = badgePermiso(permiso?.status, permiso?.puedeLlamar);
  const puedeLlamar = Boolean(permiso?.puedeLlamar);

  const llamar = async () => {
    onMenuClose?.();
    setLlamando(true);
    try {
      await iniciarLlamadaSalienteDesdeUi({
        conversacionId,
        nombreContacto,
        waId,
        leadId,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo iniciar la llamada");
    } finally {
      setLlamando(false);
    }
  };

  if (variant === "menu") {
    return (
      <>
        {puedeLlamar ? (
          <DropdownMenuItem
            onClick={() => void llamar()}
          >
            <Icon name="mdi:phone" size={20} />
            {llamando ? "Llamando…" : "Llamar por WhatsApp"}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={() => {
              if (!puedeSolicitar) return;
              onMenuClose?.();
              solicitar.mutate();
            }}
          >
            <Icon name="mdi:phone-plus" size={20} />
            Pedir permiso de llamada
          </DropdownMenuItem>
        )}
      </>
    );
  }

  return (
    <div className="hidden items-center gap-1 md:flex">
      <span className="sr-only" aria-live="polite">
        {badge.label}
      </span>
      {puedeLlamar ? (
        <TableAction
          icon="mdi:phone"
          label={`Llamar por WhatsApp · ${badge.label}`}
          loading={llamando}
          onClick={() => void llamar()}
          className="size-10 text-green-600 hover:bg-green-50 hover:text-green-600 dark:text-green-400 dark:hover:bg-green-500/15 dark:hover:text-green-400"
        />
      ) : (
        <TableAction
          icon="mdi:phone-plus"
          label="Pedir permiso de llamada"
          disabled={!puedeSolicitar || permisoQuery.isLoading}
          loading={solicitar.isPending}
          onClick={() => solicitar.mutate()}
          className="size-10"
        />
      )}
      {!permisoQuery.isLoading ? (
        <Badge color={badge.color} size="sm" className="hidden lg:inline-flex">
          {badge.label}
        </Badge>
      ) : null}
    </div>
  );
}
