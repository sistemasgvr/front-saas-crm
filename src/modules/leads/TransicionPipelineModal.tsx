"use client";

import Label from "@/src/components/form/Label";
import { useId, useState } from "react";
import Button from "@/src/components/ui/button/Button";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";
import Select from "@/src/components/form/Select";
import TextArea from "@/src/components/form/input/TextArea";
import Input from "@/src/components/form/input/InputField";
import InmuebleSelect from "@/src/modules/inmuebles/InmuebleSelect";
import {
  construirPayloadTransicion,
  formularioTransicionValido,
  valoresInicialesTransicion,
} from "./pipeline-transicion";
import type { CampoTransicionMeta } from "./types";

export default function TransicionPipelineModal({
  open = true,
  titulo,
  descripcion,
  campos,
  loading,
  onConfirmar,
  onCancelar,
}: {
  open?: boolean;
  titulo: string;
  descripcion?: string;
  campos: CampoTransicionMeta[];
  loading?: boolean;
  onConfirmar: (payload: {
    notaTransicion?: string;
    metadata?: Record<string, string>;
  }) => void;
  onCancelar: () => void;
}) {
  const baseId = useId();
  // Sin useEffect de reset: el padre siempre desmonta este modal al cerrar
  // (render condicional `destinoTransicion && <TransicionPipelineModal/>`),
  // así que cada apertura ya es un mount fresco con `valores` vacío — no
  // hace falta sincronizar nada cuando cambian `titulo`/`campos`.
  const [valores, setValores] = useState<Record<string, string>>(() =>
    valoresInicialesTransicion(campos),
  );

  const setValor = (codigo: string, valor: string) => {
    setValores((prev) => ({ ...prev, [codigo]: valor }));
  };

  const puedeConfirmar = formularioTransicionValido(campos, valores);

  const handleConfirmar = () => {
    if (!puedeConfirmar) return;
    onConfirmar(construirPayloadTransicion(campos, valores));
  };

  return (
    <Modal
      open={open}
      onClose={onCancelar}
      header={
        <ModalHeading title={titulo} description={descripcion} />
      }
      footer={
        <ModalFooter>
          <Button type="button" size="sm" variant="outline" className="w-full sm:w-auto" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            variant="primary"
            className="w-full sm:w-auto"
            loading={loading}
            disabled={!puedeConfirmar}
            onClick={handleConfirmar}
          >
            Confirmar
          </Button>
        </ModalFooter>
      }
    >
      <div className="px-6 py-2">
        <div className="space-y-3">
          {campos.map((campo, index) => {
            const inputId = `${baseId}-${campo.codigo}-${index}`;
            if (campo.tipo === "textarea" || campo.codigo === "notaTransicion") {
              return (
                <div key={campo.codigo}>
                  <Label htmlFor={inputId}>
                    {campo.etiqueta}
                    {campo.requerido ? <span className="text-red-500"> *</span> : null}
                  </Label>
                  <TextArea
                    id={inputId}
                    rows={3}
                    placeholder={campo.placeholder}
                    value={valores[campo.codigo] ?? ""}
                    onChange={(e) => setValor(campo.codigo, e.target.value)}
                  />
                </div>
              );
            }
            if (campo.tipo === "select") {
              return (
                <div key={campo.codigo}>
                  <Label>
                    {campo.etiqueta}
                    {campo.requerido ? <span className="text-red-500"> *</span> : null}
                  </Label>
                  <Select
                    options={(campo.opciones ?? []).map((o) => ({
                      value: o.codigo,
                      label: o.etiqueta,
                    }))}
                    placeholder={`Elige ${campo.etiqueta.toLowerCase()}`}
                    value={valores[campo.codigo] ?? ""}
                    onChange={(v) => setValor(campo.codigo, v)}
                  />
                </div>
              );
            }
            if (campo.tipo === "datetime") {
              return (
                <div key={campo.codigo}>
                  <Label htmlFor={inputId}>
                    {campo.etiqueta}
                    {campo.requerido ? <span className="text-red-500"> *</span> : null}
                  </Label>
                  <Input
                    id={inputId}
                    type="datetime-local"
                    value={valores[campo.codigo] ?? ""}
                    onChange={(e) => setValor(campo.codigo, e.target.value)}
                    required={campo.requerido}
                  />
                </div>
              );
            }
            if (campo.codigo === "referenciaInmueble") {
              return (
                <div key={campo.codigo}>
                  <Label>
                    {campo.etiqueta}
                    {campo.requerido ? <span className="text-red-500"> *</span> : null}
                  </Label>
                  <InmuebleSelect
                    inmuebleId={valores.inmuebleId ?? ""}
                    referencia={valores.referenciaInmueble ?? ""}
                    required={campo.requerido}
                    onChange={({ inmuebleId, referencia }) => {
                      setValores((prev) => ({
                        ...prev,
                        inmuebleId,
                        referenciaInmueble: referencia,
                      }));
                    }}
                  />
                </div>
              );
            }
            return (
              <div key={campo.codigo}>
                <Label htmlFor={inputId}>
                  {campo.etiqueta}
                  {campo.requerido ? <span className="text-red-500"> *</span> : null}
                </Label>
                <Input
                  id={inputId}
                  type="text"
                  placeholder={campo.placeholder}
                  value={valores[campo.codigo] ?? ""}
                  onChange={(e) => setValor(campo.codigo, e.target.value)}
                  required={campo.requerido}
                />
              </div>
            );
          })}
        </div>

        {!puedeConfirmar && (
          <p className="mt-3 text-xs text-gray-400">Completa los campos obligatorios (*) para continuar.</p>
        )}
        {campos.some((c) => c.codigo === "visitaProgramadaEn") ? (
          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Horario: todos los días 08:00–20:00 (Lima). No se puede solapar con otra visita del mismo asesor.
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
