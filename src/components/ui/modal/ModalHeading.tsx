import type { ReactNode } from "react";
import { DialogDescription, DialogTitle } from "@/src/components/tailadmin/dialog";
import { Icon } from "@/src/components/ui/Icon";
import { cn } from "@/src/lib/cn";

/** Título de Modal (solo dentro de su `header`): `DialogTitle` de TailAdmin con icono opcional. */
export default function ModalHeading({ title, description, icon, danger = false }: {
  title: ReactNode;
  description?: ReactNode;
  icon?: string;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 px-6 pt-6 pb-4 pe-14">
      {icon && (
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            danger
              ? "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-500"
              : "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
          )}
        >
          <Icon name={icon} size={20} />
        </span>
      )}
      <div className="min-w-0">
        <DialogTitle className="break-words">{title}</DialogTitle>
        {description && <DialogDescription className="mt-1">{description}</DialogDescription>}
      </div>
    </div>
  );
}
