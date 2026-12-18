"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/src/lib/cn";

export const CRM_LOGO_SRC = "/images/logo/logo-crm.png";
/** Mismo logo con las letras blancas, para fondos oscuros. */
const CRM_LOGO_DARK_SRC = "/images/logo/logo-crm-dark.png";
export const CRM_LOGO_ALT = "CRM";

interface AppLogoProps {
  logoUrl?: string | null;
  organizationName?: string;
  variant?: "full" | "icon";
  width?: number;
  height?: number;
  className?: string;
  href?: string;
  priority?: boolean;
  /** El fondo es oscuro en los dos temas (panel del login). */
  onDark?: boolean;
}

export default function AppLogo({
  logoUrl,
  organizationName,
  variant = "full",
  width = 160,
  height = 40,
  className = "",
  href,
  priority = false,
  onDark = false,
}: AppLogoProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const custom = !!logoUrl && failedSource !== logoUrl;
  const alt = custom
    ? `Logo de ${organizationName ?? "la empresa"}`
    : CRM_LOGO_ALT;
  const onError = () => {
    if (custom) setFailedSource(logoUrl!);
  };
  const imagen = (src: string, visibilidad = "") =>
    variant === "icon" ? (
      <Image
        key={src}
        src={src}
        alt={alt}
        width={160}
        height={40}
        priority={priority}
        unoptimized
        onError={onError}
        className={cn(
          custom ? "h-9 w-9 object-contain" : "absolute inset-s-0 top-1/2 h-9 w-auto max-w-none -translate-y-1/2",
          visibilidad,
        )}
      />
    ) : (
      <Image
        key={src}
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        unoptimized
        onError={onError}
        className={cn("h-auto max-h-full max-w-full object-contain object-center", className, visibilidad)}
        style={{ width, height: custom ? height : "auto", maxHeight: height }}
      />
    );
  const imagenes = custom ? (
    imagen(logoUrl!)
  ) : onDark ? (
    imagen(CRM_LOGO_DARK_SRC)
  ) : (
    <>
      {imagen(CRM_LOGO_SRC, "dark:hidden")}
      {imagen(CRM_LOGO_DARK_SRC, "hidden dark:block")}
    </>
  );
  const content =
    variant === "icon" ? (
      <div className={cn("relative h-9 w-9 shrink-0 overflow-hidden", className)}>{imagenes}</div>
    ) : (
      imagenes
    );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0 items-center">
        {content}
      </Link>
    );
  }

  return content;
}
