"use client";

import { Checkbox as TemplateCheckbox } from "@/src/components/tailadmin/checkbox";
import { cn } from "@/src/lib/cn";

interface CheckboxProps {
  label?: string;
  ariaLabel?: string;
  checked: boolean;
  className?: string;
  id?: string;
  name?: string;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** Casilla de TailAdmin con etiqueta clicable. */
export default function Checkbox({ label, ariaLabel, checked, onChange, disabled = false, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        "flex items-center gap-3 text-sm text-gray-700 select-none dark:text-gray-300",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
      )}
    >
      <TemplateCheckbox
        {...props}
        checked={checked}
        disabled={disabled}
        aria-label={label ? undefined : ariaLabel}
        onCheckedChange={(next) => onChange(next)}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
}
