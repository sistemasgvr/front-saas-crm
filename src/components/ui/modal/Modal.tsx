"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent } from "@/src/components/tailadmin/dialog";
import { cn } from "@/src/lib/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Franja fija arriba (título, avatar, etc.) — no se mueve al desplazar el contenido. */
  header?: ReactNode;
  /** Franja fija abajo (botones de acción) — no se mueve al desplazar el contenido. */
  footer?: ReactNode;
  /** Ancho con prefijo `sm:` (ej. `sm:max-w-2xl`): en móvil ocupa todo el ancho. */
  className?: string;
  showCloseButton?: boolean;
}

/**
 * `dialog` de TailAdmin en 3 franjas: `header` y `footer` quedan quietos y solo
 * se desplaza `children`, así un formulario largo nunca esconde sus botones.
 * Los botones de acción van siempre en `footer` (ver ModalFooter).
 * El cierre lo decide quien lo usa: `onClose` puede ignorarlo mientras guarda.
 */
export default function Modal({ open, onClose, children, header, footer, className, showCloseButton = true }: ModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn("flex max-h-[min(90dvh,45rem)] flex-col gap-0 overflow-hidden p-0 *:data-[slot=dialog-close]:z-10", className)}
      >
        {header && <div className="shrink-0">{header}</div>}
        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="shrink-0">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}
