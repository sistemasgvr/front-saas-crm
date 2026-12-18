import type { ReactNode } from "react";

interface TableCardProps {
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Contenedor de tabla de página completa — patrón `BasicTableOne` del template
 * TailAdmin (tailadmin-nextjs-2.5.2/src/components/main/tables). Para una
 * tabla dentro de una sección con título y botones usa `TableSectionCard`.
 */
export default function TableCard({ children, footer }: TableCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/5 dark:bg-white/3">
      <div className="max-w-full overflow-x-auto">{children}</div>
      {footer ? (
        <div className="border-t border-gray-100 px-5 py-4 sm:px-6 dark:border-white/5">{footer}</div>
      ) : null}
    </div>
  );
}

/** Clases de `BasicTableOne` (template) — úsalas en vez de escribirlas a mano. */
export const theadClass = "border-b border-gray-100 dark:border-white/5";
export const tbodyClass = "divide-y divide-gray-100 dark:divide-white/5";
export const thClass =
  "px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400";
export const thClassEnd =
  "px-5 py-3 text-end text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400";
// Sin `text-start` (es el default del td): así `${tdClass} text-end` no choca.
export const tdClass = "px-5 py-4 text-sm text-gray-500 sm:px-6 dark:text-gray-400";
export const tdPrimaryClass = "px-5 py-4 text-start sm:px-6";
