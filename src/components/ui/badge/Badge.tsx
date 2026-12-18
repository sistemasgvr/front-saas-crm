import type { ReactNode } from "react";
import { Badge as TemplateBadge } from "@/src/components/tailadmin/badge";

export type BadgeColor = "primary" | "success" | "error" | "warning" | "info" | "light" | "dark";

interface BadgeProps {
  variant?: "light" | "solid";
  size?: "sm" | "md";
  color?: BadgeColor;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
  className?: string;
  title?: string;
}

/** Insignia de TailAdmin. El gris neutro del template es `gray`; en el CRM se pide como `light`. */
export default function Badge({ variant = "light", color = "primary", size = "sm", startIcon, endIcon, children, ...props }: BadgeProps) {
  return (
    <TemplateBadge
      {...props}
      variant={variant}
      color={color === "light" ? "gray" : color}
      size={size === "md" ? "default" : "sm"}
    >
      {startIcon}
      {children}
      {endIcon}
    </TemplateBadge>
  );
}

export function StatusBadge({ active, activeLabel = "Activo", inactiveLabel = "Inactivo" }: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return <Badge color={active ? "success" : "light"}>{active ? activeLabel : inactiveLabel}</Badge>;
}
