"use client";

import Select from "@/src/components/form/Select";
import Button from "@/src/components/ui/button/Button";
import { PAGE_SIZE_OPTIONS } from "@/src/components/ui/use-page-size";
import {
  Pagination as TemplatePagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/src/components/tailadmin/pagination";
import { ChevronLeftIcon, ChevronRightIcon } from "@/src/components/tailadmin/icons";
import { cn } from "@/src/lib/cn";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
  /** Una sola fila para paneles estrechos (p. ej. lista de chats). */
  compact?: boolean;
  /** Con esto se muestra el selector "Mostrar N" (no en modo compacto). */
  onPageSizeChange?: (pageSize: number) => void;
}

const OPCIONES_TAMANO = PAGE_SIZE_OPTIONS.map((n) => ({ value: String(n), label: String(n) }));

/** Mismas reglas que `table-three/card-footer` del template: hasta 7 botones. */
function pageNumbers(page: number, totalPages: number): (number | "inicio" | "fin")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "fin", totalPages];
  if (page >= totalPages - 3) {
    return [1, "inicio", ...Array.from({ length: 5 }, (_, i) => totalPages - 4 + i)];
  }
  return [1, "inicio", page - 1, page, page + 1, "fin", totalPages];
}

function Cifra({ children }: { children: number }) {
  return <span className="font-medium text-gray-700 dark:text-gray-300">{children}</span>;
}

/** Paginación de TailAdmin con el resumen "Mostrando X–Y de Z". */
export default function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  itemLabel = "resultados",
  className,
  compact = false,
  onPageSizeChange,
}: PaginationProps) {
  if (total === 0) return null;

  const desde = (page - 1) * pageSize + 1;
  const hasta = Math.min(page * pageSize, total);
  const size = compact ? "icon-xs" : "icon";

  const anterior = (
    <Button
      variant="outline"
      size={size}
      disabled={page <= 1}
      onClick={() => onPageChange(page - 1)}
      aria-label="Página anterior"
    >
      <ChevronLeftIcon className="rtl:rotate-180" />
    </Button>
  );
  const siguiente = (
    <Button
      variant="outline"
      size={size}
      disabled={page >= totalPages}
      onClick={() => onPageChange(page + 1)}
      aria-label="Página siguiente"
    >
      <ChevronRightIcon className="rtl:rotate-180" />
    </Button>
  );

  return (
    <div data-tour="pagination" className={cn("flex items-center justify-between gap-3", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {onPageSizeChange && !compact ? (
          <label className="flex shrink-0 items-center gap-2 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
            <span className="hidden sm:inline">Mostrar</span>
            <Select
              compact
              required
              options={OPCIONES_TAMANO}
              value={String(pageSize)}
              onChange={(value) => onPageSizeChange(Number(value))}
              ariaLabel={`${itemLabel} por página`}
              className="w-18 data-[size=sm]:h-10 sm:w-20"
            />
          </label>
        ) : null}
        <p className={cn("min-w-0 text-gray-500 dark:text-gray-400", compact ? "truncate text-xs" : "text-xs sm:text-sm", onPageSizeChange && !compact && "whitespace-nowrap")}>
          {compact || onPageSizeChange ? null : "Mostrando "}
          <Cifra>{desde}</Cifra>–<Cifra>{hasta}</Cifra> de <Cifra>{total}</Cifra>{" "}
          {/* En teléfono, con el selector al lado, el resumen cabe en una línea sin la etiqueta. */}
          <span className={onPageSizeChange && !compact ? "hidden sm:inline" : undefined}>{itemLabel}</span>
        </p>
      </div>

      <div className={cn("flex shrink-0 items-center gap-2", !compact && "sm:hidden")}>
        {anterior}
        <span className="text-xs font-medium whitespace-nowrap text-gray-700 tabular-nums dark:text-gray-400">
          {page}/{totalPages}
        </span>
        {siguiente}
      </div>

      {!compact && (
        <TemplatePagination aria-label="Paginación" className="mx-0 hidden w-auto sm:flex">
          <PaginationContent className="gap-1.5">
            <PaginationItem>{anterior}</PaginationItem>
            {pageNumbers(page, totalPages).map((item) =>
              typeof item === "string" ? (
                <PaginationItem key={item}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <Button
                    variant={item === page ? "primary" : "outline"}
                    size="icon"
                    onClick={() => onPageChange(item)}
                    aria-label={`Página ${item}`}
                    aria-current={item === page ? "page" : undefined}
                  >
                    {item}
                  </Button>
                </PaginationItem>
              ),
            )}
            <PaginationItem>{siguiente}</PaginationItem>
          </PaginationContent>
        </TemplatePagination>
      )}
    </div>
  );
}
