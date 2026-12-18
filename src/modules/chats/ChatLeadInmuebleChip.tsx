"use client";

import { useState } from "react";
import Button from "@/src/components/ui/button/Button";
import TableAction from "@/src/components/ui/TableAction";
import { cn } from "@/src/lib/cn";
import Modal from "@/src/components/ui/modal/Modal";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import { queryKeys } from "@/src/lib/query/keys";
import { unwrapAction } from "@/src/lib/action-result";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import InmuebleSelect from "@/src/modules/inmuebles/InmuebleSelect";
import type { InmuebleInteresResumen } from "./types";
import { gestionarLeadAction } from "@/src/modules/leads/actions";

function etiquetaInmueble(inmueble: InmuebleInteresResumen) {
  return `${inmueble.codigo} — ${inmueble.titulo}`;
}

/**
 * Icono / modal para asignar el inmueble de interés del lead del chat.
 * Puede controlarse desde fuera (menú ⋮ en mobile) con `open` + `onOpenChange`.
 */
export default function ChatLeadInmuebleChip({
  leadId,
  conversacionId,
  inmuebleInteres,
  open: openControlado,
  onOpenChange,
  showTrigger = true,
  triggerClassName,
}: {
  leadId: string;
  conversacionId: string;
  inmuebleInteres: InmuebleInteresResumen | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
  triggerClassName?: string;
}) {
  const [openInterno, setOpenInterno] = useState(false);
  const controlado = openControlado !== undefined;
  const modalAbierto = controlado ? openControlado : openInterno;
  const [inmuebleId, setInmuebleId] = useState("");
  const [referencia, setReferencia] = useState("");

  function setModalAbierto(next: boolean) {
    if (!controlado) setOpenInterno(next);
    onOpenChange?.(next);
  }

  const guardar = useAppMutation({
    mutationFn: async (nextId: string | null) =>
      unwrapAction(await gestionarLeadAction(leadId, { inmuebleInteresId: nextId })),
    successMessage: inmuebleInteres
      ? "Inmueble de interés actualizado"
      : "Inmueble de interés asignado",
    invalidateKeys: [
      queryKeys.whatsappChat(conversacionId),
      queryKeys.whatsappChats,
      queryKeys.lead(leadId),
      queryKeys.leadsAll,
    ],
  });

  // Al abrir (o si cambia el inmueble mientras está abierto) el formulario
  // parte del inmueble vigente — ajuste durante el render, no en efecto.
  const [aperturaPrevia, setAperturaPrevia] = useState<{
    abierto: boolean;
    inmueble: typeof inmuebleInteres;
  } | null>(null);
  if (
    aperturaPrevia === null ||
    aperturaPrevia.abierto !== modalAbierto ||
    aperturaPrevia.inmueble !== inmuebleInteres
  ) {
    setAperturaPrevia({ abierto: modalAbierto, inmueble: inmuebleInteres });
    if (modalAbierto) {
      setInmuebleId(inmuebleInteres?.id ?? "");
      setReferencia(inmuebleInteres ? etiquetaInmueble(inmuebleInteres) : "");
    }
  }

  function cerrar() {
    if (guardar.isPending) return;
    setModalAbierto(false);
  }

  const titulo = inmuebleInteres
    ? `Inmueble: ${etiquetaInmueble(inmuebleInteres)}`
    : "Asignar inmueble";

  return (
    <>
      {showTrigger ? (
        <TableAction
          icon={inmuebleInteres ? "mdi:home-outline" : "mdi:home-plus-outline"}
          label={titulo}
          onClick={() => setModalAbierto(true)}
          className={cn(
            "size-10",
            inmuebleInteres && "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
            triggerClassName,
          )}
        />
      ) : null}

      <Modal
        open={modalAbierto}
        onClose={cerrar}
        header={
          <ModalHeading
            icon="mdi:home-city-outline"
            title={inmuebleInteres ? "Cambiar inmueble" : "Asignar inmueble"}
            description="Inmueble de interés del lead vinculado a este chat."
          />
        }
        footer={
          <ModalFooter>
            <Button type="button" variant="outline" size="sm" onClick={cerrar} disabled={guardar.isPending}>
              Cancelar
            </Button>
            {inmuebleInteres ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={guardar.isPending}
                onClick={() =>
                  guardar.mutate(null, { onSuccess: () => setModalAbierto(false) })
                }
              >
                Quitar
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              loading={guardar.isPending}
              disabled={!inmuebleId || inmuebleId === inmuebleInteres?.id}
              onClick={() =>
                guardar.mutate(inmuebleId, { onSuccess: () => setModalAbierto(false) })
              }
            >
              Guardar
            </Button>
          </ModalFooter>
        }
      >
        <div className="px-6 py-2">
          <InmuebleSelect
            inmuebleId={inmuebleId}
            referencia={referencia}
            disabled={guardar.isPending}
            onChange={({ inmuebleId: nextId, referencia: nextRef }) => {
              setInmuebleId(nextId);
              setReferencia(nextRef);
            }}
          />
        </div>
      </Modal>
    </>
  );
}
