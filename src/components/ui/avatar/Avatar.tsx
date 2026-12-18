"use client";

import { Avatar as TemplateAvatar, AvatarFallback, AvatarImage } from "@/src/components/tailadmin/avatar";
import { Icon } from "@/src/components/ui/Icon";
import { cn } from "@/src/lib/cn";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  shape?: "circle" | "rounded";
  icon?: string;
  className?: string;
}

const ICONO: Record<AvatarSize, number> = { xs: 12, sm: 16, md: 20, lg: 24, xl: 28, "2xl": 36 };

function iniciales(name: string) {
  const partes = name.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

/** Avatar de TailAdmin: imagen y, si falta o falla, icono o iniciales. `2xl` es el de la cabecera de perfil. */
export default function Avatar({ name, src, size = "md", shape = "circle", icon, className }: AvatarProps) {
  const radio = shape === "circle" ? undefined : "rounded-lg";
  return (
    <TemplateAvatar
      size={size === "md" ? "default" : size === "2xl" ? "xl" : size}
      className={cn(size === "2xl" && "data-[size=xl]:size-20", radio, className)}
      aria-hidden
    >
      {src ? <AvatarImage src={src} alt="" className={radio} /> : null}
      <AvatarFallback className={cn("font-medium", size === "2xl" && "text-2xl", radio)}>
        {icon ? <Icon name={icon} size={ICONO[size]} /> : iniciales(name)}
      </AvatarFallback>
    </TemplateAvatar>
  );
}
