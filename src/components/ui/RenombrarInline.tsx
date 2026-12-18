"use client";

import { useState } from "react";
import Button from "@/src/components/ui/button/Button";
import Input from "@/src/components/form/input/InputField";
import TableAction from "@/src/components/ui/TableAction";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";

/** Lápiz + modal pequeño para renombrar leads / chats. */
export default function RenombrarInline({
  nombreActual,
  onGuardar,
  disabled = false,
  titulo = "Renombrar",
  ariaLabel = "Renombrar",
}: {
  nombreActual: string;
  onGuardar: (nombre: string) => Promise<void>;
  disabled?: boolean;
  titulo?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [valor, setValor] = useState(nombreActual);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function guardar() {
    const nombre = valor.trim();
    if (nombre.length < 1) {
      setError("El nombre no puede estar vacío");
      return;
    }
    if (nombre.length > 200) {
      setError("Máximo 200 caracteres");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await onGuardar(nombre);
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar el nombre");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TableAction
        icon="mdi:pencil-outline"
        label={ariaLabel}
        disabled={disabled}
        onClick={() => {
          // Cada apertura parte del nombre vigente y sin errores previos.
          setValor(nombreActual);
          setError(null);
          setOpen(true);
        }}
        className="size-8"
      />

      <Modal
        open={open}
        onClose={() => {
          if (!loading) setOpen(false);
        }}
        className="sm:max-w-sm"
        showCloseButton={!loading}
        header={<ModalHeading title={titulo} />}
        footer={
          <ModalFooter>
            <Button size="sm" variant="outline" disabled={loading} onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" loading={loading} onClick={() => void guardar()}>
              Guardar
            </Button>
          </ModalFooter>
        }
      >
        <div className="px-6 py-1">
          <Input
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="Nombre"
            aria-label="Nombre"
            disabled={loading}
            autoComplete="off"
            error={Boolean(error)}
            hint={error ?? undefined}
          />
        </div>
      </Modal>
    </>
  );
}
