"use client";

import { DialogDescription } from "@/src/components/tailadmin/dialog";
import Button from "@/src/components/ui/button/Button";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "./ModalFooter";
import ModalHeading from "./ModalHeading";

/** Confirmación simple (Tomar lead, bloquear, etc.) — evita window.confirm. */
export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  loading = false,
  variant = "brand",
  error,
  icon,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  variant?: "brand" | "danger";
  error?: string;
  icon?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      className="sm:max-w-sm"
      showCloseButton={false}
      header={<ModalHeading title={title} icon={icon ?? "mdi:help-circle-outline"} danger={variant === "danger"} />}
      footer={
        <ModalFooter error={error}>
          <Button size="sm" variant="outline" disabled={loading} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button size="sm" variant={variant === "danger" ? "danger" : "primary"} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </ModalFooter>
      }
    >
      <DialogDescription className="px-6 pb-2">{description}</DialogDescription>
    </Modal>
  );
}
