"use client";

import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { Button as TemplateButton } from "@/src/components/tailadmin/button";
import { Spinner } from "@/src/components/ui/Spinner";

type TemplateProps = ComponentProps<typeof TemplateButton>;

const VARIANTES = {
  primary: "default",
  outline: "outline",
  danger: "destructive",
  ghost: "ghost",
  link: "link",
} as const;

const TAMANOS = {
  xs: "sm",
  sm: "default",
  md: "lg",
  "icon-xs": "icon-xs",
  "icon-sm": "icon-sm",
  icon: "icon",
  "icon-lg": "icon-lg",
} as const;

export type ButtonVariant = keyof typeof VARIANTES;
export type ButtonSize = keyof typeof TAMANOS;

export interface ButtonProps extends Omit<TemplateProps, "variant" | "size" | "render" | "nativeButton" | "className"> {
  children?: ReactNode;
  size?: ButtonSize;
  variant?: ButtonVariant;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  loading?: boolean;
  className?: string;
  /** Con `href` se dibuja como enlace (no metas un Button dentro de un Link). */
  href?: string;
}

/** Botón de TailAdmin con estado de carga, iconos y enlace. */
export default function Button({
  children,
  type = "button",
  size = "md",
  variant = "primary",
  startIcon,
  endIcon,
  disabled = false,
  loading = false,
  href,
  ...props
}: ButtonProps) {
  const enlace = href && !disabled && !loading;

  return (
    <TemplateButton
      {...props}
      type={enlace ? undefined : type}
      variant={VARIANTES[variant]}
      size={TAMANOS[size]}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...(enlace ? { nativeButton: false, render: <Link href={href} /> } : {})}
    >
      {loading ? <Spinner /> : startIcon}
      {loading && size.startsWith("icon") ? null : children}
      {loading ? null : endIcon}
    </TemplateButton>
  );
}
