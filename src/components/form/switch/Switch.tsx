"use client";

import { Switch as TemplateSwitch } from "@/src/components/tailadmin/switch";
import { cn } from "@/src/lib/cn";

interface SwitchProps {
  /** Texto visible junto al switch. Sin él, pasa `ariaLabel` (p. ej. dentro de una tabla). */
  label?: string;
  ariaLabel?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  size?: "sm" | "default";
}

/** Interruptor de TailAdmin con etiqueta. */
export default function Switch({ label, ariaLabel, disabled = false, onChange, ...props }: SwitchProps) {
  return (
    <label
      className={cn(
        "flex w-fit items-center gap-3 text-sm font-medium text-gray-700 select-none dark:text-gray-400",
        disabled ? "cursor-not-allowed text-gray-400 dark:text-gray-600" : "cursor-pointer",
      )}
    >
      <TemplateSwitch
        {...props}
        disabled={disabled}
        aria-label={label ? undefined : ariaLabel}
        onCheckedChange={(next) => onChange?.(next)}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
}
