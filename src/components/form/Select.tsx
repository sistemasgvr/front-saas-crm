"use client";

import {
  Select as TemplateSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/tailadmin/select";
import { cn } from "@/src/lib/cn";
import FieldHint from "@/src/components/form/FieldHint";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  options: Option[];
  /** Con texto y sin `required`, la lista ofrece volver a "sin selección". */
  placeholder?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  className?: string;
  compact?: boolean;
  defaultValue?: string;
  value?: string;
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  hint?: string;
  ariaLabel?: string;
}

/** Lista desplegable de TailAdmin. Cadena vacía = sin selección. */
export default function Select({
  options,
  placeholder = "Selecciona una opción",
  onChange,
  onBlur,
  className,
  compact = false,
  defaultValue = "",
  value,
  name,
  id,
  required = false,
  disabled = false,
  error = false,
  hint,
  ariaLabel,
}: SelectProps) {
  const seleccion = value ?? defaultValue;
  // Valor guardado que ya no está en la lista: se sigue mostrando.
  const opciones =
    seleccion && !options.some((option) => option.value === seleccion)
      ? [...options, { value: seleccion, label: seleccion }]
      : options;
  const vacio = opciones.length === 0;
  // "Todos", "Cualquiera"…: opción real con value "". Base UI la trataría como sin selección.
  const etiquetaVacia = options.find((option) => option.value === "")?.label;
  const opcionVacia = etiquetaVacia !== undefined;
  const items = [
    ...(placeholder && !required && !opcionVacia ? [{ value: "", label: placeholder }] : []),
    ...opciones,
  ];

  return (
    <div className="min-w-0">
      <TemplateSelect
        items={items}
        value={seleccion || (opcionVacia ? "" : null)}
        onValueChange={(next) => onChange?.(next ?? "")}
        name={name}
        required={required}
        disabled={disabled || vacio}
      >
        <SelectTrigger
          id={id}
          size={compact ? "sm" : "default"}
          aria-invalid={error || undefined}
          aria-label={ariaLabel}
          onBlur={onBlur}
          className={className}
        >
          <SelectValue
            placeholder={vacio ? "No hay opciones disponibles" : placeholder}
            className={cn("block", !seleccion && opcionVacia && "data-placeholder:text-gray-800 dark:data-placeholder:text-white/90")}
          >
            {!seleccion && opcionVacia ? etiquetaVacia : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-w-(--available-width)">
          {items.map((option) => (
            <SelectItem key={option.value} value={option.value} className="[&>div]:min-w-0 [&>div]:shrink [&>div]:whitespace-normal">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </TemplateSelect>
      <FieldHint error={error}>{hint}</FieldHint>
    </div>
  );
}
