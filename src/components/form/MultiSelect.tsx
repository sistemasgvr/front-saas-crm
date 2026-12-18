"use client";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/src/components/tailadmin/combobox";
import FieldHint from "@/src/components/form/FieldHint";
import { Icon } from "@/src/components/ui/Icon";

export interface MultiSelectOption {
  value: string;
  label: string;
  /** Texto secundario bajo la etiqueta (ej. código). */
  description?: string;
  icon?: string;
}

interface MultiSelectProps {
  id?: string;
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  onBlur?: () => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  error?: boolean;
  hint?: string;
}

/** Selección múltiple con chips y buscador — `combobox` de TailAdmin. */
export default function MultiSelect({
  id,
  options,
  value,
  onChange,
  onBlur,
  placeholder = "Selecciona una o más opciones",
  emptyText = "No hay opciones disponibles",
  disabled = false,
  error = false,
  hint,
}: MultiSelectProps) {
  const anchor = useComboboxAnchor();
  const seleccionadas = options.filter((option) => value.includes(option.value));

  return (
    <div className="min-w-0">
      <Combobox
        multiple
        items={options}
        value={seleccionadas}
        onValueChange={(next: MultiSelectOption[]) => onChange(next.map((option) => option.value))}
        isItemEqualToValue={(a: MultiSelectOption, b: MultiSelectOption) => a.value === b.value}
        itemToStringLabel={(option: MultiSelectOption) => `${option.label} ${option.description ?? ""}`}
        onOpenChange={(open) => {
          if (!open) onBlur?.();
        }}
        disabled={disabled}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(elegidas: MultiSelectOption[]) =>
              elegidas.map((option) => <ComboboxChip key={option.value}>{option.label}</ComboboxChip>)
            }
          </ComboboxValue>
          <ComboboxChipsInput
            id={id}
            onBlur={onBlur}
            aria-invalid={error || undefined}
            placeholder={seleccionadas.length === 0 ? placeholder : undefined}
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{options.length === 0 ? emptyText : "Sin resultados"}</ComboboxEmpty>
          <ComboboxList>
            {(option: MultiSelectOption) => (
              <ComboboxItem key={option.value} value={option}>
                {option.icon && <Icon name={option.icon} size={20} />}
                <span className="min-w-0">
                  <span className="block truncate">{option.label}</span>
                  {option.description && (
                    <span className="block truncate text-xs font-normal text-gray-500 dark:text-gray-400">
                      {option.description}
                    </span>
                  )}
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldHint error={error}>{hint}</FieldHint>
    </div>
  );
}
