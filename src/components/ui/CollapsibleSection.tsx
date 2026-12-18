"use client";

import type { ReactNode } from "react";
import Badge, { type BadgeColor } from "@/src/components/ui/badge/Badge";
import HelpTooltip from "@/src/components/ui/HelpTooltip";
import { Icon } from "@/src/components/ui/Icon";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/src/components/tailadmin/collapsible";
import { ChevronDownIcon } from "@/src/components/tailadmin/icons";

export default function CollapsibleSection({
  title,
  icon,
  description,
  help,
  preview,
  badge,
  badgeColor = "light",
  defaultOpen = false,
  children,
}: {
  title: string;
  icon: string;
  description?: string;
  /** Texto de ayuda en tooltip (?), sin ocupar espacio en el encabezado. */
  help?: string;
  /** Texto breve visible con la sección cerrada (ej. nombre de campaña). */
  preview?: string;
  badge?: string;
  badgeColor?: BadgeColor;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      data-tour-section={title}
      className="group/section rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
    >
      <div className="flex items-center gap-2 p-4 sm:px-6">
        <CollapsibleTrigger className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg text-start outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/20">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
            <Icon name={icon} size={20} className="text-gray-800 dark:text-white/90" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span role="heading" aria-level={2} className="text-base font-medium text-gray-800 dark:text-white/90">
                {title}
              </span>
              {badge ? (
                <Badge color={badgeColor} size="sm">
                  {badge}
                </Badge>
              ) : null}
            </span>
            {preview || description ? (
              <span className="mt-0.5 block truncate text-sm text-gray-500 group-data-open/section:whitespace-normal dark:text-gray-400">
                {preview ? (
                  <>
                    <span className="group-data-open/section:hidden">{preview}</span>
                    {description ? <span className="hidden group-data-open/section:inline">{description}</span> : null}
                  </>
                ) : (
                  description
                )}
              </span>
            ) : null}
          </span>
        </CollapsibleTrigger>
        {help ? <HelpTooltip content={help} placement="bottom" align="end" /> : null}
        <CollapsibleTrigger
          aria-label={`Abrir o cerrar ${title}`}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-500 outline-hidden hover:bg-gray-50 focus-visible:ring-3 focus-visible:ring-brand-500/20 dark:text-gray-400 dark:hover:bg-white/5"
        >
          <ChevronDownIcon className="size-5 transition-transform duration-200 group-data-open/section:rotate-180" />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <div className="border-t border-gray-100 p-4 sm:p-6 dark:border-gray-800">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
