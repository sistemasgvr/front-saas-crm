"use client";

import type { ComponentProps } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/src/components/tailadmin/input-group";
import { Icon } from "@/src/components/ui/Icon";
import { cn } from "@/src/lib/cn";

interface SearchInputProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "type"> {
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
}

/** Buscador con lupa y botón para limpiar, sobre el `input-group` de TailAdmin. */
export default function SearchInput({ value, onChange, compact = false, className, ...props }: SearchInputProps) {
  return (
    // Compacto = mismo alto que los demás controles compactos (Input, SelectSearch): h-9.
    <InputGroup className={cn(compact && "h-9 rounded-lg", className)}>
      <InputGroupAddon className={cn(compact && "ps-3")}>
        <Icon name="mdi:magnify" size={compact ? 16 : 18} />
      </InputGroupAddon>
      <InputGroupInput
        {...props}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="[&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Limpiar búsqueda" onClick={() => onChange("")}>
            <Icon name="mdi:close" size={16} />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
