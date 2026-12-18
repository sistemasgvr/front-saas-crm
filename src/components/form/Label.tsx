import type { ReactNode } from "react";
import { Label as TemplateLabel } from "@/src/components/tailadmin/label";
import { cn } from "@/src/lib/cn";

interface LabelProps {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
  /** Campo obligatorio: agrega el asterisco rojo estándar. */
  required?: boolean;
}

/** Etiqueta de campo con los estilos de `FieldLabel` en los formularios de TailAdmin. */
export default function Label({ children, className, required = false, ...props }: LabelProps) {
  return (
    <TemplateLabel {...props} className={cn("mb-2 block leading-snug text-gray-700 dark:text-gray-300", className)}>
      {children}
      {required ? (
        <span className="text-red-500" aria-hidden="true">
          {" "}*
        </span>
      ) : null}
    </TemplateLabel>
  );
}
