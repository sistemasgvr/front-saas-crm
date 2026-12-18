import type { ReactNode } from "react";
import { FieldError } from "@/src/components/tailadmin/field";

/**
 * Contenido estándar de la prop `footer` de Modal: botones como en los diálogos
 * de TailAdmin (a la derecha; apilados en móvil) y, encima, el error del envío.
 *
 * Si el submit vive aquí, queda fuera del <form>: enlázalo con `form="<id>"`.
 */
export default function ModalFooter({ children, error }: { children: ReactNode; error?: string }) {
  return (
    <div className="px-6 py-4">
      {error && <FieldError className="mb-3">{error}</FieldError>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end">{children}</div>
    </div>
  );
}
