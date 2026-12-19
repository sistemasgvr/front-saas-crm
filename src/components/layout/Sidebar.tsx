"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import AppLogo from "@/src/components/ui/AppLogo";
import { Icon } from "@/src/components/ui/Icon";
import { queryKeys } from "@/src/lib/query/keys";
import { intervaloDeRespaldo } from "@/src/stores/tiempo-real.store";
import { getChatsUnreadCount } from "@/src/modules/chats/queries";
import { getLeadsNuevosCount } from "@/src/modules/leads/queries";
import {
  Sidebar as TemplateSidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/src/components/tailadmin/sidebar";
import { HorizontalDotsIcon } from "@/src/components/tailadmin/icons";
import { cn } from "@/src/lib/cn";
import type { CodigoPermiso } from "@/src/lib/permisos";

export type NavItem = {
  name: string;
  icon: string;
  path: string;
  requiereModulo?: string;
  /** Permiso efectivo necesario (ver src/lib/permisos.ts); con una lista basta uno. */
  requierePermiso?: CodigoPermiso | CodigoPermiso[];
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

interface SidebarProps {
  logoUrl?: string | null;
  organizationName?: string;
  /** Lista plana (admin / compat). Si hay `groups`, se ignora. */
  items?: NavItem[];
  /** Secciones por producto (app cliente). */
  groups?: NavGroup[];
  homeHref: string;
  /** Título único cuando solo se pasa `items`. */
  sectionTitle?: string;
}

function NavLink({ item, active, expanded, badge, onNavigate }: {
  item: NavItem;
  active: boolean;
  expanded: boolean;
  badge: number;
  onNavigate: () => void;
}) {
  return (
    <Link
      data-tour-nav={item.path}
      href={item.path}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={expanded ? undefined : item.name}
      className={cn(
        "group menu-item",
        active ? "menu-item-active" : "menu-item-inactive",
        expanded ? "lg:justify-start" : "lg:justify-center",
      )}
    >
      <span className={cn("relative", active ? "menu-item-icon-active" : "menu-item-icon-inactive")}>
        <Icon name={item.icon} size={24} />
        {badge > 0 && !expanded && (
          <span className="absolute -inset-e-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white">
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </span>
      {expanded && <span className="menu-item-text">{item.name}</span>}
      {badge > 0 && expanded && (
        <span className="ms-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-medium text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

export default function Sidebar({
  items,
  groups,
  homeHref,
  logoUrl,
  organizationName,
  sectionTitle = "Menú",
}: SidebarProps) {
  const { open, isMobile, isHovered, setOpenMobile } = useSidebar();
  const pathname = usePathname();
  const expanded = open || isHovered || isMobile;

  const resolvedGroups: NavGroup[] =
    groups && groups.length > 0
      ? groups
      : [{ title: sectionTitle, items: items ?? [] }];

  const allItems = resolvedGroups.flatMap((g) => g.items);

  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  const tieneChats = allItems.some((item) => item.path === "/chats");
  const chatsUnreadQuery = useQuery({
    queryKey: queryKeys.whatsappChatsUnreadCount,
    queryFn: () => getChatsUnreadCount(),
    enabled: tieneChats,
    refetchInterval: () => intervaloDeRespaldo(90_000),
  });
  const chatsNoLeidos = chatsUnreadQuery.data?.count ?? 0;

  const tieneLeads = allItems.some((item) => item.path === "/leads");
  const leadsNuevosQuery = useQuery({
    queryKey: queryKeys.leadsNuevosCount,
    queryFn: () => getLeadsNuevosCount(),
    enabled: tieneLeads,
    refetchInterval: 60_000,
  });
  const leadsNuevos = leadsNuevosQuery.data?.count ?? 0;

  const badgeFor = (path: string) =>
    path === "/chats" ? chatsNoLeidos : path === "/leads" ? leadsNuevos : 0;

  return (
    <TemplateSidebar side="left" collapsible="icon" data-tour="sidebar">
      <SidebarHeader className="px-5 pt-5 pb-8">
        <div className={cn("flex h-10 items-center", expanded ? "justify-start" : "justify-center")}>
          <AppLogo
            logoUrl={logoUrl}
            organizationName={organizationName}
            href={homeHref}
            variant={expanded ? "full" : "icon"}
            width={150}
            height={40}
            priority
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="overflow-y-auto px-5 duration-300 ease-linear">
        <nav className="mb-6" aria-label="Menú principal">
          <div className="flex flex-col gap-4">
            {resolvedGroups.map((group) => (
              <SidebarGroup key={group.title} className="p-0">
                {/* Sin el ocultamiento por CSS del primitivo: contraída muestra los puntos, como el template. */}
                <SidebarGroupLabel
                  className={cn(
                    "mb-4 flex h-auto p-0 text-xs leading-5 text-gray-400 uppercase",
                    expanded
                      ? "justify-start"
                      : "xl:justify-center group-data-[collapsible=icon]/sidebar:mt-0 group-data-[collapsible=icon]/sidebar:opacity-100",
                  )}
                >
                  {expanded ? group.title : <HorizontalDotsIcon />}
                </SidebarGroupLabel>
                <SidebarMenu className="gap-1">
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.path}>
                      <NavLink
                        item={item}
                        active={isActive(item.path)}
                        expanded={expanded}
                        badge={badgeFor(item.path)}
                        onNavigate={() => setOpenMobile(false)}
                      />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </div>
        </nav>
      </SidebarContent>
    </TemplateSidebar>
  );
}
