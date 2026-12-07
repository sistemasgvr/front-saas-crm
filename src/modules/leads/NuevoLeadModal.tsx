"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import Button from "@/src/components/ui/button/Button";
import Input from "@/src/components/form/input/InputField";
import Label from "@/src/components/form/Label";
import Select from "@/src/components/form/Select";
import HelpTooltip from "@/src/components/ui/HelpTooltip";
import { Icon } from "@/src/components/ui/Icon";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import SelectSearch from "@/src/components/ui/filters/SelectSearch";
import { unwrapAction } from "@/src/lib/action-result";
import { queryKeys } from "@/src/lib/query/keys";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import { getInmueblesFiltro } from "@/src/modules/inmuebles/queries";
import { etiquetaInmuebleFiltro, type InmuebleFiltroOption } from "@/src/modules/inmuebles/types";
import { crearLeadManualAction } from "./actions";
import { ETIQUETA_TIPO_LEAD } from "./pipeline";
import { getAsignables } from "./queries";
import {
  FUENTES_LEAD_MANUAL,
  TIPOS_LEAD_INMOBILIARIA,
  type CrearLeadManualInput,
  type FuenteLeadManual,
  type ReferenciaNombrada,
  type TipoLeadInmobiliaria,
} from "./types";

const FORM_ID = "nuevo-lead-form";
const SIN_ASIGNAR = "";
const AYUDA_CONTACTO = "Indica al menos uno: teléfono o email.";

/**
 * Alta manual de un lead desde la lista. Montarlo con una `key` nueva en cada
 * apertura: así el formulario siempre arranca vacío.
 */
export default function NuevoLeadModal({
  open,
  onClose,
  usuarioId,
  puedeAsignar,
  inmueblesHabilitado,
}: {
  open: boolean;
  onClose: () => void;
  usuarioId: string;
  puedeAsignar: boolean;
  inmueblesHabilitado: boolean;
}) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [fuente, setFuente] = useState<FuenteLeadManual | "">("");
  const [tipoLead, setTipoLead] = useState<TipoLeadInmobiliaria | "">("");
  const [asignadoUsuarioId, setAsignadoUsuarioId] = useState(puedeAsignar ? usuarioId : SIN_ASIGNAR);
  const [inmuebleInteresId, setInmuebleInteresId] = useState("");
  /** El aviso aparece tras el primer intento y se recalcula al editar. */
  const [intentado, setIntentado] = useState(false);
  const error = !intentado
    ? undefined
    : !nombre.trim()
      ? "El nombre es obligatorio."
      : !telefono.trim() && !email.trim()
        ? "Indica al menos un teléfono o un email para poder contactarlo."
        : undefined;

  const asignablesQuery = useQuery({
    queryKey: queryKeys.leadsAsignables,
    queryFn: getAsignables,
    enabled: open && puedeAsignar,
  });
  const inmueblesQuery = useQuery<InmuebleFiltroOption[]>({
    queryKey: queryKeys.inmueblesFiltro,
    queryFn: getInmueblesFiltro,
    enabled: open && inmueblesHabilitado,
  });

  const opcionesAsesor = useMemo(
    () =>
      (asignablesQuery.data ?? []).map((u: ReferenciaNombrada) => ({
        value: u.id,
        label: u.id === usuarioId ? `${u.nombre} (yo)` : u.nombre,
      })),
    [asignablesQuery.data, usuarioId],
  );
  const opcionesInmueble = useMemo(
    () => (inmueblesQuery.data ?? []).map((o) => ({ value: o.id, label: etiquetaInmuebleFiltro(o) })),
    [inmueblesQuery.data],
  );

  const crear = useAppMutation({
    mutationFn: async (input: CrearLeadManualInput) => unwrapAction(await crearLeadManualAction(input)),
    successMessage: "Lead creado",
    invalidateKeys: [queryKeys.leadsAll],
  });

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIntentado(true);
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio || (!telefono.trim() && !email.trim())) return;
    crear.mutate(
      {
        nombre: nombreLimpio,
        telefono: telefono.trim() || undefined,
        email: email.trim() || undefined,
        fuente: fuente || undefined,
        tipoLead: tipoLead || undefined,
        asignadoUsuarioId: puedeAsignar ? asignadoUsuarioId || undefined : undefined,
        inmuebleInteresId: inmuebleInteresId || undefined,
      },
      { onSuccess: onClose },
    );
  }

  return (
    <Modal
      open={open}
      onClose={crear.isPending ? () => undefined : onClose}
      className="max-w-lg"
      header={
        <div className="flex items-start gap-3 px-5 py-4 pr-12">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Icon name="mdi:account-plus-outline" size={22} />
          </span>
          <div>
            <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">Nuevo lead</h3>
            <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
              Registro manual — entra al pipeline como Nuevo.
            </p>
          </div>
        </div>
      }
      footer={
        <ModalFooter error={error}>
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={crear.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} size="sm" loading={crear.isPending}>
            Crear lead
          </Button>
        </ModalFooter>
      }
    >
      <form id={FORM_ID} onSubmit={enviar} noValidate className="grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="nuevo-lead-nombre" required>
            Nombre
          </Label>
          <Input
            id="nuevo-lead-nombre"
            value={nombre}
            maxLength={200}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre del contacto"
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="nuevo-lead-telefono">
            <span className="inline-flex items-center gap-1">
              Teléfono
              <HelpTooltip content={AYUDA_CONTACTO} />
            </span>
          </Label>
          <Input
            id="nuevo-lead-telefono"
            type="tel"
            value={telefono}
            maxLength={40}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="+51999999999"
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="nuevo-lead-email">
            <span className="inline-flex items-center gap-1">
              Email
              <HelpTooltip content={AYUDA_CONTACTO} />
            </span>
          </Label>
          <Input
            id="nuevo-lead-email"
            type="email"
            value={email}
            maxLength={255}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            autoComplete="off"
          />
        </div>
        <div>
          <Label htmlFor="nuevo-lead-fuente">
            <span className="inline-flex items-center gap-1">
              Origen
              <HelpTooltip content="El lead queda marcado como Manual; aquí indicas cómo llegó el contacto." />
            </span>
          </Label>
          <Select
            id="nuevo-lead-fuente"
            compact
            value={fuente}
            placeholder="Sin especificar"
            options={FUENTES_LEAD_MANUAL.map((f) => ({ value: f.value, label: f.label }))}
            onChange={(v) => setFuente(v as FuenteLeadManual | "")}
          />
        </div>
        <div>
          <Label htmlFor="nuevo-lead-tipo">Tipo</Label>
          <Select
            id="nuevo-lead-tipo"
            compact
            value={tipoLead}
            placeholder="Sin clasificar"
            options={TIPOS_LEAD_INMOBILIARIA.map((t) => ({ value: t, label: ETIQUETA_TIPO_LEAD[t] ?? t }))}
            onChange={(v) => setTipoLead(v as TipoLeadInmobiliaria | "")}
          />
        </div>
        <div className={inmueblesHabilitado ? "" : "sm:col-span-2"}>
          <Label htmlFor="nuevo-lead-asesor">
            <span className="inline-flex items-center gap-1">
              Asesor
              <HelpTooltip
                content={
                  puedeAsignar
                    ? "Sin asignar: queda en el pool y se aplica la auto-asignación si está activa."
                    : "Los leads que creas quedan asignados a ti."
                }
              />
            </span>
          </Label>
          {puedeAsignar ? (
            <SelectSearch
              id="nuevo-lead-asesor"
              compact
              value={asignadoUsuarioId}
              options={opcionesAsesor}
              placeholder={asignablesQuery.isLoading ? "Cargando…" : "Sin asignar (pool)"}
              searchPlaceholder="Buscar asesor…"
              onChange={setAsignadoUsuarioId}
            />
          ) : (
            <p className="flex h-9 items-center gap-1.5 text-theme-sm text-gray-600 dark:text-gray-300">
              <Icon name="mdi:account-check-outline" size={16} className="text-gray-400" />
              Tú
            </p>
          )}
        </div>
        {inmueblesHabilitado ? (
          <div>
            <Label htmlFor="nuevo-lead-inmueble">Inmueble de interés</Label>
            <SelectSearch
              id="nuevo-lead-inmueble"
              compact
              value={inmuebleInteresId}
              options={opcionesInmueble}
              placeholder={
                inmueblesQuery.isLoading
                  ? "Cargando…"
                  : opcionesInmueble.length === 0
                    ? "Sin inmuebles en catálogo"
                    : "Ninguno"
              }
              searchPlaceholder="Buscar por código o título…"
              disabled={opcionesInmueble.length === 0}
              onChange={setInmuebleInteresId}
            />
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
