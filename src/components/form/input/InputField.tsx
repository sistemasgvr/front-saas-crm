"use client";

import type { ComponentProps, MouseEvent } from "react";
import { Input as TemplateInput } from "@/src/components/tailadmin/input";
import { CalendarIcon, TimeIcon } from "@/src/components/tailadmin/icons";
import FieldHint from "@/src/components/form/FieldHint";
import { cn } from "@/src/lib/cn";

interface InputProps extends ComponentProps<"input"> {
  compact?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
}

const TIPOS_FECHA = ["date", "datetime-local", "month", "time"];

function abrirSelector(event: MouseEvent<HTMLButtonElement>) {
  const input = event.currentTarget.parentElement?.querySelector("input");
  if (!input || input.disabled) return;
  input.focus();
  try {
    input.showPicker();
  } catch {
    // Navegador sin showPicker: queda el foco para escribir la fecha.
  }
}

/** Campo de texto de TailAdmin. Las fechas usan el selector nativo con el icono del template. */
export default function Input({ type = "text", className, compact = false, success = false, error = false, hint, ...props }: InputProps) {
  const esFecha = TIPOS_FECHA.includes(type);
  const IconoFecha = type === "time" ? TimeIcon : CalendarIcon;

  return (
    <div>
      <div className="relative">
        <TemplateInput
          {...props}
          type={type}
          aria-invalid={error || undefined}
          data-success={success || undefined}
          className={cn(
            compact && "h-9 rounded-lg py-2 ps-3.5 pe-3.5",
            esFecha && "pe-10 [&::-webkit-calendar-picker-indicator]:hidden",
            className,
          )}
        />
        {esFecha && (
          <button
            type="button"
            tabIndex={-1}
            onClick={abrirSelector}
            disabled={props.disabled}
            aria-label={type === "time" ? "Elegir hora" : "Elegir fecha"}
            className="absolute inset-y-0 inset-e-0 flex items-center ps-2 pe-3.5 text-gray-500 disabled:opacity-50 dark:text-gray-400"
          >
            <IconoFecha className="size-5" />
          </button>
        )}
      </div>
      <FieldHint error={error}>{hint}</FieldHint>
    </div>
  );
}
