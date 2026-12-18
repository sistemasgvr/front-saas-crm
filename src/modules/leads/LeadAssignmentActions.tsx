"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/tailadmin/dropdown";
import TableAction from "@/src/components/ui/TableAction";
import { queryKeys } from "@/src/lib/query/keys";
import { unwrapAction } from "@/src/lib/action-result";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import { asignarLeadAction, liberarLeadAction, tomarLeadAction } from "./actions";
import { getAsignables } from "./queries";
import type { ReferenciaNombrada } from "./types";
import { usePermisos } from "@/src/context/PermisosContext";

export default function LeadAssignmentActions({
  leadId,
  asignado,
}: {
  leadId: string;
  asignado: ReferenciaNombrada | null;
}) {
  const [asignarAbierto, setAsignarAbierto] = useState(false);
  const queryClient = useQueryClient();
  const puede = usePermisos();
  const esAdmin = puede("leads.asignar");

  const asignablesQuery = useQuery({
    queryKey: queryKeys.leadsAsignables,
    queryFn: getAsignables,
    enabled: asignarAbierto,
  });

  const tomar = useAppMutation({
    mutationFn: async () => unwrapAction(await tomarLeadAction(leadId)),
    successMessage: "Lead tomado",
    invalidateKeys: [queryKeys.leadsAll, queryKeys.whatsappChats],
  });
  const liberar = useAppMutation({
    mutationFn: async (asesorId: string) => unwrapAction(await liberarLeadAction(leadId, asesorId)),
    successMessage: "Lead liberado",
    invalidateKeys: [queryKeys.leadsAll, queryKeys.whatsappChats],
  });
  const asignar = useAppMutation({
    mutationFn: async ({ usuarioId, asesorEsperadoId }: {
      usuarioId: string;
      asesorEsperadoId: string | null;
    }) => unwrapAction(await asignarLeadAction(leadId, usuarioId, asesorEsperadoId)),
    successMessage: "Lead asignado",
    invalidateKeys: [queryKeys.leadsAll, queryKeys.whatsappChats],
  });
  const ocupado = tomar.isPending || liberar.isPending || asignar.isPending;
  const alFallar = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.leadsAll });
  };

  return (
    <div className="flex items-center justify-end gap-1">
      {!asignado && (
        <TableAction
          icon="mdi:hand-front-left-outline"
          label="Tomar lead"
          disabled={ocupado}
          onClick={() => tomar.mutate(undefined, { onError: alFallar })}
        />
      )}
      {esAdmin && (
        <DropdownMenu open={asignarAbierto} onOpenChange={setAsignarAbierto}>
          <DropdownMenuTrigger
            render={<TableAction icon="mdi:account-arrow-right-outline" label="Asignar a…" disabled={ocupado} />}
          />
          <DropdownMenuContent align="end" className="max-h-80 w-56 overflow-y-auto">
            {asignablesQuery.isLoading ? (
              <p className="px-3 py-2.5 text-sm text-gray-500 dark:text-gray-400">Cargando…</p>
            ) : asignablesQuery.isError ? (
              <DropdownMenuItem closeOnClick={false} onClick={() => void asignablesQuery.refetch()}>
                No se pudo cargar a los asesores. Reintentar.
              </DropdownMenuItem>
            ) : !asignablesQuery.data || asignablesQuery.data.length === 0 ? (
              <p className="px-3 py-2.5 text-sm text-gray-500 dark:text-gray-400">Sin miembros en la organización.</p>
            ) : (
              asignablesQuery.data.map((usuario) => (
                <DropdownMenuItem
                  key={usuario.id}
                  onClick={() =>
                    asignar.mutate({ usuarioId: usuario.id, asesorEsperadoId: asignado?.id ?? null }, { onError: alFallar })
                  }
                  className={usuario.id === asignado?.id ? "text-brand-500 dark:text-brand-400" : undefined}
                >
                  {usuario.nombre}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {esAdmin && asignado && (
        <TableAction
          icon="mdi:link-off"
          label="Liberar lead"
          variant="danger"
          disabled={ocupado}
          onClick={() => liberar.mutate(asignado.id, { onError: alFallar })}
        />
      )}
    </div>
  );
}
