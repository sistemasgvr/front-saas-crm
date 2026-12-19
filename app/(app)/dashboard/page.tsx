import { redirect } from "next/navigation";
import { getMe } from "@/src/lib/auth";
import { getDefaultClientRoute, isModuloHabilitado } from "@/src/lib/modules";
import { tienePermiso } from "@/src/lib/permisos";
import DashboardTabs from "@/src/modules/dashboard/DashboardTabs";

export default async function DashboardPage() {
  const me = await getMe();
  if (!me) {
    redirect("/login");
  }
  const verGeneral = tienePermiso(me.permisos, "dashboard.ver");
  const verAtencion =
    tienePermiso(me.permisos, "dashboard.atencion") ||
    tienePermiso(me.permisos, "dashboard.atencion_propia");
  if (!isModuloHabilitado(me.modulos, "DASHBOARD") || (!verGeneral && !verAtencion)) {
    redirect(getDefaultClientRoute(me));
  }

  return (
    <DashboardTabs
      verGeneral={verGeneral}
      verAtencion={verAtencion}
      usuarioId={me.usuario.id}
      inmueblesHabilitado={isModuloHabilitado(me.modulos, "INMUEBLES")}
    />
  );
}
