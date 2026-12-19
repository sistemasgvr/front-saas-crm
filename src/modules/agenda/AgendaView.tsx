"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import type {
  DateSelectInfo,
  DatesSetInfo,
  EventClickInfo,
  EventDisplayInfo,
  EventInput,
} from "@fullcalendar/react";
import esLocale from "@fullcalendar/react/locales/es";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import listPlugin from "@fullcalendar/react/list";
import interactionPlugin from "@fullcalendar/react/interaction";
import { DateTime } from "luxon";
import Select from "@/src/components/form/Select";
import Button from "@/src/components/ui/button/Button";
import { Icon } from "@/src/components/ui/Icon";
import PageHeader from "@/src/components/ui/PageHeader";
import { QueryError } from "@/src/components/ui/PageLoader";
import { CalendarSkeleton } from "@/src/components/ui/skeletons";
import { queryKeys } from "@/src/lib/query/keys";
import { unwrapAction } from "@/src/lib/action-result";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import {
  actualizarActividadAgendaAction,
  actualizarVisitaAgendaAction,
  crearActividadAgendaAction,
} from "@/src/modules/leads/actions";
import { getAgendaVisitas, getAsignables } from "@/src/modules/leads/queries";
import type {
  ActualizarActividadAgendaInput,
  ActualizarVisitaAgendaInput,
  AgendaItemRow,
  CrearActividadAgendaInput,
  ReferenciaNombrada,
} from "@/src/modules/leads/types";
import AgendaItemDetalleModal from "./AgendaItemDetalleModal";
import CrearActividadAgendaModal from "./CrearActividadAgendaModal";
import { usePermisos } from "@/src/context/PermisosContext";

// Tema Breezy de FullCalendar v7, copiado al proyecto y ajustado a TailAdmin.
const EventCalendar = dynamic(
  () =>
    import("@/src/components/calendar/breezy/EventCalendar").then(
      (m) => m.EventCalendar,
    ),
  { ssr: false },
);

const ZONA_AGENDA = "America/Lima";
const TITULO_SEMANA = {
  day: "numeric",
  month: "short",
  year: "numeric",
} as const;

const COLOR_ESTADO: Record<string, string> = {
  PROGRAMADA: "#465fff",
  REALIZADA: "#12b76a",
  COMPLETADA: "#12b76a",
  NO_SHOW: "#f79009",
  CANCELADA: "#98a2b3",
};

const ETIQUETA_TIPO: Record<string, string> = {
  VISITA: "Visita",
  LLAMADA: "Llamada",
  REUNION: "Reunión",
  SEGUIMIENTO: "Seguimiento",
  OTRO: "Otra",
};

const ETIQUETA_ESTADO: Record<string, string> = {
  PROGRAMADA: "Programada",
  REALIZADA: "Realizada",
  COMPLETADA: "Completada",
  NO_SHOW: "No asistió",
  CANCELADA: "Cancelada",
};

/** Rango del mes calendario en America/Lima → ISO UTC reales. */
const MQ_MOVIL = "(max-width: 639px)";

function suscribirMovil(onChange: () => void) {
  const mq = window.matchMedia(MQ_MOVIL);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const leerMovil = () => window.matchMedia(MQ_MOVIL).matches;
const leerMovilServidor = () => null;

function rangoInicial(cuandoIso?: string | null): {
  desde: string;
  hasta: string;
} {
  const ancla = cuandoIso
    ? DateTime.fromISO(cuandoIso, { zone: "utc" }).setZone(ZONA_AGENDA)
    : DateTime.now().setZone(ZONA_AGENDA);
  const base = ancla.isValid ? ancla : DateTime.now().setZone(ZONA_AGENDA);
  return {
    desde: base.startOf("month").toUTC().toISO()!,
    hasta: base.endOf("month").toUTC().toISO()!,
  };
}

function itemAEvento(item: AgendaItemRow): EventInput {
  const lead = item.leadNombre ?? "Sin nombre";
  const tipo = ETIQUETA_TIPO[item.tipo] ?? item.tipo;
  const asesor = item.asignado?.nombre ?? "Sin asesor";
  const estado = ETIQUETA_ESTADO[item.estado] ?? item.estado;
  const modalidad =
    item.modalidad === "VIRTUAL"
      ? "Virtual"
      : item.modalidad === "PRESENCIAL"
        ? "Presencial"
        : null;
  const detalleParts = [
    tipo,
    modalidad,
    `${item.duracionMinutos} min`,
    asesor,
  ].filter(Boolean);

  const start = item.programadaEn;
  let end = item.programadaFin || undefined;
  if (end && start && new Date(end).getTime() <= new Date(start).getTime()) {
    end = new Date(
      new Date(start).getTime() + Math.max(1, item.duracionMinutos) * 60_000,
    ).toISOString();
  }

  return {
    id: `${item.origen}:${item.id}`,
    title: `${item.titulo} · ${lead}`,
    start,
    end,
    allDay: false,
    color: COLOR_ESTADO[item.estado] ?? COLOR_ESTADO.PROGRAMADA,
    extendedProps: {
      item,
      leadId: item.leadId,
      leadNombre: lead,
      telefono: item.leadTelefono,
      titulo: item.titulo,
      tipo,
      duracion: `${item.duracionMinutos} min`,
      asesor,
      estado,
      detalle: detalleParts.join(" · "),
    },
  };
}

function EventoContenido({ arg }: { arg: EventDisplayInfo }) {
  const p = arg.event.extendedProps;
  const vista = arg.view.type;
  if (vista.startsWith("list")) {
    return (
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium text-gray-800 dark:text-white/90">
          {String(p.tipo)} · {String(p.titulo ?? arg.event.title)}
        </span>
        <span className="text-xs text-gray-600 dark:text-gray-300">
          {String(p.leadNombre ?? "")}
          {p.telefono ? ` · ${String(p.telefono)}` : ""}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {String(p.detalle ?? "")} · {String(p.estado ?? "")}
        </span>
      </div>
    );
  }
  // Mes: una línea (punto de estado + título + hora) para no esconder
  // eventos bajo "+más". El punto usa el color del estado del evento.
  if (vista.startsWith("dayGrid")) {
    return (
      <>
        <span
          aria-hidden
          className="me-1 size-1.5 shrink-0 rounded-full bg-(--fc-event-color)"
        />
        {arg.timeText ? (
          <span className={arg.timeClass}>{arg.timeText}</span>
        ) : null}
        <span className={arg.titleClass}>{String(p.titulo ?? "")}</span>
      </>
    );
  }
  // Semana/día: bloque con hora, tipo · título y lead si hay espacio.
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-semibold">
        {String(p.tipo)} · {String(p.titulo ?? "")}
      </span>
      {arg.isShort ? null : (
        <span className="truncate">{String(p.leadNombre ?? "")}</span>
      )}
      {arg.timeText && !arg.isShort ? (
        <span className="truncate opacity-80">{arg.timeText}</span>
      ) : null}
    </div>
  );
}

export default function AgendaView({
  usuarioId,
  inmueblesHabilitado = false,
}: {
  usuarioId: string;
  inmueblesHabilitado?: boolean;
}) {
  const puede = usePermisos();
  const esAdmin = puede("leads.ver_todos");
  const searchParams = useSearchParams();
  const deepLinkVisitaId = searchParams.get("visitaId");
  const deepLinkActividadId = searchParams.get("actividadId");
  const deepLinkCuando = searchParams.get("cuando");
  const tieneDeepLink = Boolean(deepLinkVisitaId || deepLinkActividadId);
  const [rango, setRango] = useState(() => rangoInicial(deepLinkCuando));
  const [asignadoFiltro, setAsignadoFiltro] = useState(
    esAdmin ? "todos" : "mios",
  );
  // null en el servidor: el calendario espera a conocer el ancho real.
  const movilCliente = useSyncExternalStore<boolean | null>(
    suscribirMovil,
    leerMovil,
    leerMovilServidor,
  );
  const esMovil = movilCliente === true;
  const calendarioListo = movilCliente !== null;
  // Vista que eligió el usuario (o FullCalendar al montar); antes de eso,
  // la predeterminada según el ancho.
  const [vistaElegida, setVistaActual] = useState<string | null>(null);
  const vistaActual = vistaElegida ?? (esMovil ? "listWeek" : "timeGridWeek");
  const [itemSeleccionado, setItemSeleccionado] =
    useState<AgendaItemRow | null>(null);
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [slotInicial, setSlotInicial] = useState<string | null>(null);
  const [deepLinkAplicado, setDeepLinkAplicado] = useState(false);
  const [deepLinkRangoAjustado, setDeepLinkRangoAjustado] = useState(false);

  const asignablesQuery = useQuery({
    queryKey: queryKeys.leadsAsignables,
    queryFn: getAsignables,
    enabled: esAdmin,
  });

  const agendaQuery = useQuery({
    queryKey: queryKeys.leadsAgenda({
      desde: rango.desde,
      hasta: rango.hasta,
      asignado: asignadoFiltro,
    }),
    queryFn: () =>
      getAgendaVisitas({
        desde: rango.desde,
        hasta: rango.hasta,
        asignado: asignadoFiltro,
      }),
    placeholderData: keepPreviousData,
  });

  const crearActividad = useAppMutation({
    showErrorToast: false,
    mutationFn: async (input: CrearActividadAgendaInput) =>
      unwrapAction(await crearActividadAgendaAction(input)),
    successMessage: "Actividad agendada",
    invalidateKeys: [queryKeys.leadsAgendaAll, queryKeys.leadsAll],
  });

  const actualizarVisita = useAppMutation({
    mutationFn: async ({
      visitaId,
      input,
    }: {
      visitaId: string;
      input: ActualizarVisitaAgendaInput;
    }) => unwrapAction(await actualizarVisitaAgendaAction(visitaId, input)),
    successMessage: "Visita actualizada",
    invalidateKeys: [queryKeys.leadsAgendaAll, queryKeys.leadsAll],
  });

  const actualizarActividad = useAppMutation({
    mutationFn: async ({
      actividadId,
      input,
    }: {
      actividadId: string;
      input: ActualizarActividadAgendaInput;
    }) =>
      unwrapAction(await actualizarActividadAgendaAction(actividadId, input)),
    successMessage: "Actividad actualizada",
    invalidateKeys: [queryKeys.leadsAgendaAll, queryKeys.leadsAll],
  });

  const events = useMemo(
    () => (agendaQuery.data ?? []).map(itemAEvento),
    [agendaQuery.data],
  );

  // Abrir detalle si venimos de una notificación (?visitaId= / ?actividadId=).
  // Ajuste durante el render (no efecto): cada rama marca deepLink*, así que
  // converge en una sola pasada por estado de la consulta.
  if (
    tieneDeepLink &&
    !deepLinkAplicado &&
    !agendaQuery.isLoading &&
    !agendaQuery.isFetching
  ) {
    const item = (agendaQuery.data ?? []).find((row) =>
      deepLinkVisitaId
        ? row.origen === "visita" && row.id === deepLinkVisitaId
        : row.origen === "actividad" && row.id === deepLinkActividadId,
    );
    if (item) {
      setItemSeleccionado(item);
      setDeepLinkAplicado(true);
    } else if (!deepLinkRangoAjustado && deepLinkCuando) {
      setRango(rangoInicial(deepLinkCuando));
      if (esAdmin) setAsignadoFiltro("todos");
      setDeepLinkRangoAjustado(true);
    } else {
      // Ya ajustamos rango y no está: no insistir (fuera de permisos / cancelado).
      setDeepLinkAplicado(true);
    }
  }

  const opcionesAsignado = useMemo(() => {
    const base = [
      { value: "todos", label: "Todos los asesores" },
      { value: "mios", label: "Mis actividades" },
    ];
    const extras = (asignablesQuery.data ?? [])
      .filter((u: ReferenciaNombrada) => u.id !== usuarioId)
      .map((u: ReferenciaNombrada) => ({ value: u.id, label: u.nombre }));
    return [...base, ...extras];
  }, [asignablesQuery.data, usuarioId]);

  function onDatesSet(arg: DatesSetInfo) {
    setVistaActual(arg.view.type);
    // No pisar el rango del deep-link mientras resolvemos la actividad.
    if (tieneDeepLink && !deepLinkAplicado) return;
    const desde = arg.start.toISOString();
    const hasta = new Date(arg.end.getTime() - 1).toISOString();
    setRango((prev) => {
      if (prev.desde === desde && prev.hasta === hasta) return prev;
      return { desde, hasta };
    });
  }

  function onEventClick(arg: EventClickInfo) {
    const item = arg.event.extendedProps.item as AgendaItemRow | undefined;
    if (item) setItemSeleccionado(item);
  }

  function onDateSelect(arg: DateSelectInfo) {
    setSlotInicial(arg.start.toISOString());
    setCrearAbierto(true);
    arg.view.calendar.unselect();
  }

  return (
    <div data-tour="agenda-page" className="space-y-4">
      <PageHeader
        title="Agenda"
        description="Actividades del equipo (llamadas, reuniones, seguimientos y visitas). Crea desde aquí sin pasar por el pipeline."
      >
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {esAdmin ? (
            <div className="w-full min-w-0 sm:w-64">
              <Select
                options={opcionesAsignado}
                value={asignadoFiltro}
                onChange={setAsignadoFiltro}
                placeholder="Filtrar asesor"
              />
            </div>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="primary"
            className="w-full sm:w-auto"
            startIcon={<Icon name="mdi:calendar-plus" size={18} />}
            data-tour="agenda-create"
            onClick={() => {
              setSlotInicial(null);
              setCrearAbierto(true);
            }}
          >
            Nueva actividad
          </Button>
        </div>
      </PageHeader>

      <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />{" "}
          Programada
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />{" "}
          Completada
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" /> No
          asistió
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gray-400" />{" "}
          Cancelada
        </span>
      </div>

      {agendaQuery.isError ? <QueryError error={agendaQuery.error} /> : null}

      <div className="relative">
        {!calendarioListo || (agendaQuery.isLoading && !agendaQuery.data) ? (
          <CalendarSkeleton />
        ) : (
          <div
            data-tour="agenda-calendar"
            className="relative h-[calc(100dvh-14rem)] min-h-[28rem] text-sm sm:min-h-[32rem]"
          >
            {agendaQuery.isFetching ? (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden bg-brand-100 dark:bg-brand-500/20">
                <div className="h-full w-1/3 animate-pulse bg-brand-500" />
              </div>
            ) : null}
            <EventCalendar
              key={esMovil ? "agenda-movil" : "agenda-desktop"}
              plugins={[
                dayGridPlugin,
                timeGridPlugin,
                listPlugin,
                interactionPlugin,
              ]}
              locale={esLocale}
              timeZone={ZONA_AGENDA}
              initialView={vistaActual}
              initialDate={
                deepLinkCuando && !Number.isNaN(Date.parse(deepLinkCuando))
                  ? deepLinkCuando
                  : undefined
              }
              headerToolbar={
                esMovil
                  ? { start: "prev,next", center: "title", end: "today" }
                  : {
                      start: "prev,next today",
                      center: "title",
                      end: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
                    }
              }
              footerToolbar={
                esMovil
                  ? {
                      center: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
                    }
                  : false
              }
              height="100%"
              slotMinTime="00:00:00"
              slotMaxTime="24:00:00"
              slotDuration="00:30:00"
              scrollTime="07:00:00"
              scrollTimeReset={false}
              allDaySlot={false}
              nowIndicator
              weekends
              editable={false}
              selectable
              selectMirror
              tableHeaderSticky={!esMovil}
              // Títulos cortos ("16–22 nov 2026") para que flechas, título y
              // "Hoy" quepan en una fila, también en móvil.
              views={{
                timeGridWeek: { titleFormat: TITULO_SEMANA },
                dayGridMonth: {
                  titleFormat: esMovil
                    ? { month: "short", year: "numeric" }
                    : { month: "long", year: "numeric" },
                },
                listWeek: {
                  titleFormat: TITULO_SEMANA,
                  listDayFormat: { weekday: "long" },
                  listDayAltFormat: { day: "numeric", month: "short" },
                },
              }}
              dayMaxEvents={esMovil ? 3 : true}
              moreLinkClick="popover"
              events={events}
              datesSet={onDatesSet}
              eventClick={onEventClick}
              select={onDateSelect}
              eventContent={(arg) => <EventoContenido arg={arg} />}
              eventTimeFormat={{
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }}
              // Textos y ayudas propios: las del locale "es" salen como
              // "Vista del semana" o "Semana antes".
              buttons={{
                prev: { hint: "Anterior" },
                next: { hint: "Siguiente" },
                today: { text: "Hoy", hint: "Ir a hoy" },
                dayGridMonth: { text: "Mes", hint: "Vista de mes" },
                timeGridWeek: { text: "Semana", hint: "Vista de semana" },
                timeGridDay: { text: "Día", hint: "Vista de día" },
                listWeek: { text: "Lista", hint: "Vista de lista" },
              }}
            />
          </div>
        )}
      </div>

      {itemSeleccionado ? (
        <AgendaItemDetalleModal
          item={itemSeleccionado}
          loading={actualizarVisita.isPending || actualizarActividad.isPending}
          inmueblesHabilitado={inmueblesHabilitado}
          onClose={() => setItemSeleccionado(null)}
          onActualizarVisita={(visitaId, input) => {
            actualizarVisita.mutate(
              { visitaId, input },
              { onSuccess: () => setItemSeleccionado(null) },
            );
          }}
          onActualizarActividad={(actividadId, input) => {
            actualizarActividad.mutate(
              { actividadId, input },
              { onSuccess: () => setItemSeleccionado(null) },
            );
          }}
        />
      ) : null}

      {crearAbierto ? (
        <CrearActividadAgendaModal
          open={crearAbierto}
          esAdmin={esAdmin}
          usuarioId={usuarioId}
          initialStart={slotInicial}
          loading={crearActividad.isPending}
          onClose={() => {
            setCrearAbierto(false);
            setSlotInicial(null);
          }}
          onCrear={async (input) => {
            await crearActividad.mutateAsync(input);
            setCrearAbierto(false);
            setSlotInicial(null);
          }}
        />
      ) : null}
    </div>
  );
}
