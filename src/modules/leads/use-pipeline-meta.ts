"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/src/lib/query/keys";
import { getMetaPipeline } from "./queries";

/** Comparte una consulta por tipo entre lista, detalle e historial. */
export function usePipelineMeta(tipoLead: string | null | undefined) {
  const tipo = tipoLead ?? "OTRO";
  return useQuery({
    queryKey: queryKeys.leadPipelineMeta(tipo),
    queryFn: () => getMetaPipeline(tipo),
  });
}

/**
 * Opciones del filtro "Pipeline": los grupos Abiertos/Cerrados y cada estado de
 * los tres embudos. Un mismo código con distinto nombre por embudo se une ("A / B").
 */
export function useOpcionesEstadoGestion() {
  const compra = usePipelineMeta("COMPRA");
  const venta = usePipelineMeta("VENTA");
  const otro = usePipelineMeta("OTRO");
  return useMemo(() => {
    const etiquetas = new Map<string, string[]>();
    for (const meta of [compra.data, venta.data, otro.data]) {
      for (const estado of meta?.estados ?? []) {
        const previas = etiquetas.get(estado.codigo) ?? [];
        if (!previas.includes(estado.etiqueta)) previas.push(estado.etiqueta);
        etiquetas.set(estado.codigo, previas);
      }
    }
    return [
      { value: "ABIERTOS", label: "Abiertos" },
      { value: "CERRADOS", label: "Cerrados" },
      ...[...etiquetas].map(([codigo, nombres]) => ({ value: codigo, label: nombres.join(" / ") })),
    ];
  }, [compra.data, venta.data, otro.data]);
}
