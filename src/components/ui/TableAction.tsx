"use client";

import Button, { type ButtonProps } from "@/src/components/ui/button/Button";
import { Icon } from "@/src/components/ui/Icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/src/components/tailadmin/tooltip";
import { cn } from "@/src/lib/cn";

interface TableActionProps extends Omit<ButtonProps, "variant" | "size" | "children" | "startIcon" | "endIcon"> {
  icon: string;
  label: string;
  variant?: "default" | "danger";
}

/** Acción de solo icono (filas de tabla, tarjetas) con el tooltip de TailAdmin. */
export default function TableAction({ icon, label, variant = "default", className, ...props }: TableActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        {...(props as object)}
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            href={props.href}
            disabled={props.disabled}
            loading={props.loading}
            aria-label={label}
            className={cn(
              "text-gray-500 dark:text-gray-400",
              variant === "danger" &&
                "hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400",
              className,
            )}
          >
            <Icon name={icon} size={18} />
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
