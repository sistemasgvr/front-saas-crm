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

const segmentador =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter("es", { granularity: "grapheme" })
    : null;

/** Primeros caracteres visibles completos: un emoji o una letra con tilde
 * nunca se cortan a la mitad (eso salía como "�"). */
function grafemas(texto: string, cantidad: number) {
  const lista = segmentador
    ? Array.from(segmentador.segment(texto), (s) => s.segment)
    : Array.from(texto);
  return lista.slice(0, cantidad).join("");
}

/** Iniciales con letras y números; emojis y símbolos del nombre se ignoran.
 * Si el nombre no tiene ninguna letra, se muestra su primer emoji. */
function iniciales(name: string) {
  const texto = name.trim();
  const palabras = texto
    .split(/\s+/)
    .map((p) => p.replace(/[^\p{L}\p{M}\p{N}]/gu, ""))
    .filter(Boolean);
  if (palabras.length === 0) return grafemas(texto, 1) || "?";
  if (palabras.length === 1) return grafemas(palabras[0], 2).toUpperCase();
  return `${grafemas(palabras[0], 1)}${grafemas(palabras[1], 1)}`.toUpperCase();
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
