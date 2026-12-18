"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/src/components/tailadmin/combobox";
import { ChevronDownIcon } from "@/src/components/tailadmin/icons";
import { cn } from "@/src/lib/cn";
import type { DynamicFilterOption } from "./types";

interface SelectSearchProps {
  id?: string;
  value: string;
  options: DynamicFilterOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  compact?: boolean;
  onChange: (value: string) => void;
}

/** Selector con buscador: disparador de `select` y lista de `combobox` de TailAdmin. */
export default function SelectSearch({
  id,
  value,
  options,
  placeholder = "Seleccionar",
  searchPlaceholder = "Buscar...",
  disabled = false,
  compact = false,
  onChange,
}: SelectSearchProps) {
  const selected = options.find((option) => option.value === value) ?? null;
  const items = options.some((option) => option.value === "") ? options : [{ value: "", label: placeholder }, ...options];

  return (
    <Combobox
      items={items}
      value={selected}
      onValueChange={(next: DynamicFilterOption | null) => onChange(next?.value ?? "")}
      isItemEqualToValue={(a: DynamicFilterOption, b: DynamicFilterOption) => a.value === b.value}
      disabled={disabled}
    >
      <ComboboxPrimitive.Trigger
        id={id}
        title={selected?.label}
        className={cn(
          "group/select-trigger flex w-full min-w-0 items-center justify-between gap-2 border border-gray-300 bg-white text-start text-sm font-normal shadow-theme-xs outline-hidden transition-all duration-200 select-none hover:border-gray-400 hover:bg-gray-50/50 focus-visible:border-brand-300 focus-visible:ring-3 focus-visible:ring-brand-500/20 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100/50 disabled:text-gray-400 disabled:shadow-none data-popup-open:border-brand-300 data-popup-open:ring-3 data-popup-open:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-800/50 dark:focus-visible:border-brand-500/40 dark:disabled:border-gray-800 dark:disabled:bg-gray-800/50 dark:data-popup-open:border-brand-500/40",
          compact ? "h-9 rounded-lg py-2 ps-3.5 pe-2.5" : "h-11 rounded-[10px] py-2.5 ps-4 pe-3.5",
          selected ? "text-gray-800 dark:text-white/90" : "text-gray-400 dark:text-gray-500",
        )}
      >
        <span className="min-w-0 truncate">{selected?.label ?? placeholder}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-gray-500 transition-transform duration-200 group-data-popup-open/select-trigger:rotate-180 dark:text-gray-400" />
      </ComboboxPrimitive.Trigger>
      <ComboboxContent className="min-w-70">
        <ComboboxInput showTrigger={false} placeholder={searchPlaceholder} />
        <ComboboxEmpty>Sin resultados</ComboboxEmpty>
        <ComboboxList>
          {(option: DynamicFilterOption) => (
            <ComboboxItem
              key={option.value}
              value={option}
              className={cn("[&>span:first-child]:min-w-0 [&>span:first-child]:shrink [&>span:first-child]:whitespace-normal", !option.value && "text-gray-500 dark:text-gray-400")}
            >
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
