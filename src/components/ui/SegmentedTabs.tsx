"use client";

import { Tabs, TabsList, TabsTrigger } from "@/src/components/tailadmin/tabs";
import { Icon } from "@/src/components/ui/Icon";
import { cn } from "@/src/lib/cn";

interface SegmentedTabsProps<T extends string> {
  options: { value: T; label: string; icon?: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  dataTour?: string;
}

/** Selector de pestañas de TailAdmin (`tabs`, variante gris). En móvil se desplaza en horizontal. */
export default function SegmentedTabs<T extends string>({ options, value, onChange, ariaLabel, className, dataTour }: SegmentedTabsProps<T>) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as T)} className={cn("max-w-full min-w-0", className)}>
      <TabsList aria-label={ariaLabel} data-tour={dataTour} className="no-scrollbar max-w-full justify-start overflow-x-auto">
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.icon ? <Icon name={option.icon} size={16} /> : null}
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
