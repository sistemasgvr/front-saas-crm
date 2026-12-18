"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ActionButton from "@/src/components/ui/ActionButton";
import Avatar from "@/src/components/ui/avatar/Avatar";
import { StatusBadge } from "@/src/components/ui/badge/Badge";
import { Icon } from "@/src/components/ui/Icon";
import PageHeader from "@/src/components/ui/PageHeader";
import SegmentedTabs from "@/src/components/ui/SegmentedTabs";
import { PageLoader, QueryError } from "@/src/components/ui/PageLoader";
import { queryKeys } from "@/src/lib/query/keys";
import EditOrganizationForm from "./EditOrganizationForm";
import ModulesMatrix from "./ModulesMatrix";
import OrganizationAuditLog from "./OrganizationAuditLog";
import { deactivateOrganizationAction as deactivateOrganizationActionResult } from "./actions";
import { getAdminOrganization, getAdminOrganizationModules } from "./queries";
import { unwrapServerAction } from "@/src/lib/action-result";
const deactivateOrganizationAction = unwrapServerAction(deactivateOrganizationActionResult);

type Pestana = "datos" | "modulos" | "bitacora";

const PESTANAS: { value: Pestana; label: string; icon: string }[] = [
  { value: "datos", label: "Datos", icon: "mdi:card-account-details-outline" },
  { value: "modulos", label: "Módulos", icon: "mdi:puzzle-outline" },
  { value: "bitacora", label: "Bitácora", icon: "mdi:clipboard-text-clock-outline" },
];

export default function OrganizationDetailView({ id }: { id: string }) {
  const [pestana, setPestana] = useState<Pestana>("datos");
  const orgQuery = useQuery({
    queryKey: queryKeys.adminOrganization(id),
    queryFn: () => getAdminOrganization(id),
  });
  const modulesQuery = useQuery({
    queryKey: queryKeys.adminOrganizationModules(id),
    queryFn: () => getAdminOrganizationModules(id),
  });

  if (orgQuery.isLoading || modulesQuery.isLoading) return <PageLoader />;
  if (orgQuery.isError) return <QueryError error={orgQuery.error} />;
  if (modulesQuery.isError) return <QueryError error={modulesQuery.error} />;
  if (!orgQuery.data) return null;

  const org = orgQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader title={org.nombre} description={org.slug} backHref="/admin/organizations" backLabel="Volver a empresas">
        {org.estado === 1 && (
          <ActionButton
            action={() => deactivateOrganizationAction(org.id)}
            successMessage="Empresa desactivada"
            loadingText="Desactivando…"
            startIcon={<Icon name="mdi:domain-off" size={18} />}
            invalidateKeys={[queryKeys.adminOrganizationsAll, queryKeys.adminOrganization(org.id)]}
          >
            Desactivar
          </ActionButton>
        )}
      </PageHeader>

      <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
        <Avatar name={org.nombre} src={org.logoUrl} shape="rounded" size="xl" icon="mdi:office-building-outline" />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-gray-800 dark:text-white/90">{org.nombre}</p>
          <p className="truncate text-sm text-gray-500">{org.slug}</p>
          <div className="mt-2">
            <StatusBadge active={org.estado === 1} activeLabel="Activa" inactiveLabel="Desactivada" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <SegmentedTabs ariaLabel="Secciones de la empresa" value={pestana} onChange={setPestana} options={PESTANAS} />

        {/* Datos queda montado al cambiar de pestaña: no se pierde lo que se estaba editando. */}
        <div
          hidden={pestana !== "datos"}
          className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3"
        >
          <EditOrganizationForm org={org} />
        </div>

        {pestana === "modulos" && (
          <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3">
            <ModulesMatrix organizacionId={org.id} activa={org.estado === 1} modulos={modulesQuery.data ?? []} />
          </div>
        )}

        {pestana === "bitacora" && <OrganizationAuditLog organizacionId={org.id} />}
      </div>
    </div>
  );
}
