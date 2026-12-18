import type { ComponentProps } from "react";
import { cn } from "@/src/lib/cn";

interface OptionTileProps extends ComponentProps<"button"> {
  selected?: boolean;
}

/** Opción elegible en forma de tarjeta (tipo de lead, modo del bot…), con los bordes y colores de TailAdmin. */
export default function OptionTile({ selected = false, className, ...props }: OptionTileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      className={cn(
        "rounded-xl border p-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "border-brand-500 bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400"
          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-white/3 dark:text-gray-300 dark:hover:bg-white/5",
        className,
      )}
    />
  );
}
