import HelpTooltip from "@/src/components/ui/HelpTooltip";
import { Icon } from "@/src/components/ui/Icon";

interface MetricCardProps {
  label: string;
  value: string | number;
  /** Nombre Iconify, p. ej. "mdi:account-group-outline". */
  icon: string;
  /** Explicación de la métrica; muestra el icono de ayuda junto a la etiqueta. */
  help?: string;
}

/**
 * Tarjeta de resumen compacta (la del dashboard) — única para todo el sistema.
 * Agrúpalas con `grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3`
 * (o `grid-cols-2` si son solo dos).
 */
export default function MetricCard({ label, value, icon, help }: MetricCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3.5 py-3 dark:border-gray-800 dark:bg-white/3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
        <Icon name={icon} size={18} className="text-gray-700 dark:text-white/90" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-start gap-0.5">
          <p className="line-clamp-2 text-xs leading-5 text-gray-500 dark:text-gray-400">{label}</p>
          {help && <HelpTooltip content={help} label={`Qué es ${label}`} iconSize={14} className="shrink-0" />}
        </div>
        <p className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
          {typeof value === "number" ? value.toLocaleString("es-PE") : value}
        </p>
      </div>
    </div>
  );
}
