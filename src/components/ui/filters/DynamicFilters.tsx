"use client";

import { useMemo } from "react";
import Checkbox from "@/src/components/form/input/Checkbox";
import Input from "@/src/components/form/input/InputField";
import Select from "@/src/components/form/Select";
import { Icon } from "@/src/components/ui/Icon";
import Button from "@/src/components/ui/button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/tailadmin/popover";
import Label from "@/src/components/form/Label";
import { cn } from "@/src/lib/cn";
import SelectSearch from "./SelectSearch";
import {
  countActiveFilters,
  isActiveFilterValue,
  type DynamicFilterFieldDef,
  type DynamicFilterValues,
} from "./types";

interface DynamicFiltersProps {
  fields: DynamicFilterFieldDef[];
  values: DynamicFilterValues;
  onChange: (values: DynamicFilterValues) => void;
  /** Botón de 36 px (h-9), a juego con `SearchInput compact`. */
  compact?: boolean;
}

function nextValues(current: DynamicFilterValues, key: string, value: string): DynamicFilterValues {
  const next = { ...current, [key]: value };
  if (!value) delete next[key];
  return next;
}

/** Empareja dos fechas consecutivas (Desde/Hasta) en una sola fila. */
function agruparCampos(fields: DynamicFilterFieldDef[]): DynamicFilterFieldDef[][] {
  const rows: DynamicFilterFieldDef[][] = [];
  for (let i = 0; i < fields.length; i += 1) {
    const field = fields[i];
    const next = fields[i + 1];
    if (field.type === "date" && next?.type === "date") {
      rows.push([field, next]);
      i += 1;
    } else {
      rows.push([field]);
    }
  }
  return rows;
}

export default function DynamicFilters({ fields, values, onChange, compact = false }: DynamicFiltersProps) {
  const activeCount = countActiveFilters(values);
  const rows = useMemo(() => agruparCampos(fields), [fields]);

  const setField = (key: string, value: string) => {
    onChange(nextValues(values, key, value));
  };

  const clearAll = () => onChange({});

  const renderControl = (field: DynamicFilterFieldDef, value: string) => {
    if (field.type === "select" && field.searchable) {
      return (
        <SelectSearch
          compact
          value={value}
          options={field.options ?? []}
          placeholder={field.placeholder ?? "Seleccionar"}
          searchPlaceholder={field.searchPlaceholder ?? "Buscar..."}
          disabled={field.disabled}
          onChange={(next) => setField(field.key, next)}
        />
      );
    }
    if (field.type === "select") {
      return (
        <Select
          value={value}
          options={field.options ?? []}
          placeholder={field.placeholder ?? "Seleccionar"}
          disabled={field.disabled}
          compact
          onChange={(next) => setField(field.key, next)}
        />
      );
    }
    if (field.type === "date") {
      return (
        <Input
          type="date"
          value={value}
          compact
          className="ps-2.5 pe-8"
          onChange={(event) => setField(field.key, event.target.value)}
        />
      );
    }
    if (field.type === "datetime") {
      // Fecha obligatoria y hora opcional: sin hora, el filtro cubre el día entero.
      const [fecha = "", hora = ""] = value.split("T");
      return (
        <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
          <Input
            type="date"
            value={fecha}
            compact
            aria-label={`${field.label}: fecha`}
            className="ps-2.5 pe-8"
            onChange={(event) => {
              const nueva = event.target.value;
              setField(field.key, nueva && hora ? `${nueva}T${hora}` : nueva);
            }}
          />
          <Input
            type="time"
            value={hora}
            compact
            disabled={!fecha}
            aria-label={`${field.label}: hora (opcional)`}
            className="ps-2.5 pe-8"
            onChange={(event) => {
              const nueva = event.target.value;
              setField(field.key, nueva ? `${fecha}T${nueva}` : fecha);
            }}
          />
        </div>
      );
    }
    if (field.type === "checkbox") {
      return (
        <div className="flex h-9 items-center rounded-lg border border-gray-300 px-3.5 dark:border-gray-700">
          <Checkbox
            checked={value === "true"}
            label={field.placeholder ?? "Sí"}
            onChange={(checked) => setField(field.key, checked ? "true" : "")}
          />
        </div>
      );
    }
    return (
      <Input
        type="search"
        value={value}
        placeholder={field.placeholder ?? "Valor"}
        compact
        onChange={(event) => setField(field.key, event.target.value)}
      />
    );
  };

  const renderField = (field: DynamicFilterFieldDef) => {
    const value = values[field.key] ?? "";
    return (
      <div key={field.key} className="min-w-0 space-y-1.5">
        <div className="flex h-5 items-center justify-between gap-1">
          <Label className="mb-0 truncate text-xs">{field.label}</Label>
          {isActiveFilterValue(value) && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Limpiar ${field.label}`}
              onClick={() => setField(field.key, "")}
              className="size-5 rounded [&_svg]:size-3!"
            >
              <Icon name="mdi:close" size={12} />
            </Button>
          )}
        </div>
        {renderControl(field, value)}
      </div>
    );
  };

  return (
    <div data-tour="filters" className="relative">
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              size={compact ? (activeCount > 0 ? "xs" : "icon-sm") : "sm"}
              aria-label="Filtros"
              className={cn(
                activeCount > 0 &&
                  "border-brand-300 bg-brand-50 text-brand-500 hover:bg-brand-50 hover:text-brand-600 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-400",
              )}
            >
              <Icon name="mdi:filter-outline" size={compact ? 18 : 20} />
              {activeCount > 0 && <span className="tabular-nums">{activeCount}</span>}
            </Button>
          }
        />
        <PopoverContent
          align="end"
          initialFocus={false}
          className="flex max-h-(--available-height) w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden border border-solid border-gray-200 shadow-theme-lg dark:border-gray-800"
        >
          <div className="custom-scrollbar min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto p-4">
            {rows.map((row) =>
              row.length === 2 ? (
                <div key={`${row[0].key}-${row[1].key}`} className="grid grid-cols-2 gap-2">
                  {row.map(renderField)}
                </div>
              ) : (
                renderField(row[0])
              ),
            )}
          </div>
          <div className="flex shrink-0 justify-end border-t border-gray-100 px-4 py-2.5 dark:border-gray-800">
            <Button
              variant="ghost"
              size="xs"
              disabled={activeCount === 0}
              onClick={clearAll}
              startIcon={<Icon name="mdi:broom" size={16} />}
            >
              Limpiar todo
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
