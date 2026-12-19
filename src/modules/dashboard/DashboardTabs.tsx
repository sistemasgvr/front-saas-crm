"use client";

import { useRouter, useSearchParams } from "next/navigation";
import SegmentedTabs from "@/src/components/ui/SegmentedTabs";
import DashboardView from "./DashboardView";
import AtencionView from "./atencion/AtencionView";

type Vista = "general" | "atencion";

const VISTAS: { value: Vista; label: string; icon: string }[] = [
  { value: "general", label: "General", icon: "mdi:view-dashboard-outline" },
  { value: "atencion", label: "Atención", icon: "mdi:timer-outline" },
];

/** Pestañas del dashboard; la vista queda en la URL (?vista=atencion) para poder compartirla. */
export default function DashboardTabs({
  verGeneral,
  verAtencion,
  usuarioId,
  inmueblesHabilitado,
}: {
  /** "Ver dashboard". */
  verGeneral: boolean;
  /** Métricas de atención del equipo o solo las propias. */
  verAtencion: boolean;
  usuarioId: string;
  inmueblesHabilitado: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const vista: Vista =
    !verGeneral || (verAtencion && searchParams.get("vista") === "atencion") ? "atencion" : "general";

  function cambiar(next: Vista) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "general") params.delete("vista");
    else params.set("vista", next);
    const qs = params.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
  }

  // Con una sola vista permitida no hay pestañas.
  const pestanas = verGeneral && verAtencion && (
    <div className="mb-4">
      <SegmentedTabs ariaLabel="Vistas del dashboard" value={vista} onChange={cambiar} options={VISTAS} />
    </div>
  );

  return vista === "atencion" ? (
    <AtencionView pestanas={pestanas} />
  ) : (
    <DashboardView usuarioId={usuarioId} inmueblesHabilitado={inmueblesHabilitado} pestanas={pestanas} />
  );
}
