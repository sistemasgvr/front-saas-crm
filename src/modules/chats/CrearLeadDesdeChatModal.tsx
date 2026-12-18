"use client";

import OptionTile from "@/src/components/ui/OptionTile";
import { useState } from "react";
import Button from "@/src/components/ui/button/Button";
import Input from "@/src/components/form/input/InputField";
import Label from "@/src/components/form/Label";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";
import { Icon } from "@/src/components/ui/Icon";
import { ETIQUETA_TIPO_LEAD } from "@/src/modules/leads/pipeline";
import { TIPOS_LEAD_INMOBILIARIA, type TipoLeadInmobiliaria } from "@/src/modules/leads/types";

const ICONO_TIPO: Record<string, string> = {
  COMPRA: "mdi:home-search-outline",
  VENTA: "mdi:home-export-outline",
  OTRO: "mdi:dots-horizontal-circle-outline",
};

export interface CrearLeadDesdeChatValues {
  nombre: string;
  telefono: string;
  email: string;
  tipoLead: TipoLeadInmobiliaria | "";
}

export default function CrearLeadDesdeChatModal({
  open,
  onClose,
  loading,
  defaults,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  loading?: boolean;
  defaults: { nombre: string; telefono: string };
  onSubmit: (values: CrearLeadDesdeChatValues) => void;
}) {
  const [nombre, setNombre] = useState(defaults.nombre);
  const [telefono, setTelefono] = useState(defaults.telefono);
  const [email, setEmail] = useState("");
  const [tipoLead, setTipoLead] = useState<TipoLeadInmobiliaria | "">("");

  // Cada apertura (o cambio de datos sugeridos con el modal abierto) parte de
  // los valores por defecto — ajuste durante el render, no en efecto.
  const [aperturaPrevia, setAperturaPrevia] = useState<{
    open: boolean;
    nombre: string;
    telefono: string;
  } | null>(null);
  if (
    aperturaPrevia === null ||
    aperturaPrevia.open !== open ||
    aperturaPrevia.nombre !== defaults.nombre ||
    aperturaPrevia.telefono !== defaults.telefono
  ) {
    setAperturaPrevia({ open, nombre: defaults.nombre, telefono: defaults.telefono });
    if (open) {
      setNombre(defaults.nombre);
      setTelefono(defaults.telefono);
      setEmail("");
      setTipoLead("");
    }
  }

  const puedeGuardar = nombre.trim().length > 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      header={
        <ModalHeading icon="mdi:account-plus-outline" title="Crear lead" description="Se vincula a este chat de WhatsApp y queda asignado a ti." />
      }
      footer={
        <ModalFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            loading={loading}
            disabled={!puedeGuardar}
            onClick={() =>
              onSubmit({
                nombre: nombre.trim(),
                telefono: telefono.trim(),
                email: email.trim(),
                tipoLead,
              })
            }
          >
            Crear lead
          </Button>
        </ModalFooter>
      }
    >
      <div className="space-y-4 px-6 py-2">
        <div>
          <Label htmlFor="lead-wa-nombre">Nombre</Label>
          <Input
            id="lead-wa-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre del contacto"
          />
        </div>
        <div>
          <Label htmlFor="lead-wa-telefono">Teléfono (opcional)</Label>
          <Input
            id="lead-wa-telefono"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="+51999999999"
          />
        </div>
        <div>
          <Label htmlFor="lead-wa-email">Email (opcional)</Label>
          <Input
            id="lead-wa-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Tipo (opcional)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {TIPOS_LEAD_INMOBILIARIA.map((tipo) => {
              const activo = tipoLead === tipo;
              return (
                <OptionTile selected={activo} key={tipo} onClick={() => setTipoLead((prev) => (prev === tipo ? "" : tipo))} className="flex flex-col items-center gap-1 text-xs">
                  <Icon name={ICONO_TIPO[tipo] ?? "mdi:circle-outline"} size={18} />
                  {ETIQUETA_TIPO_LEAD[tipo] ?? tipo}
                </OptionTile>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
