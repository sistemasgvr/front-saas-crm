"use client";

import OptionTile from "@/src/components/ui/OptionTile";
import AsignadoInactivoAviso from "@/src/components/ui/AsignadoInactivoAviso";
import { mergeMessageHistory } from "./merge-message-history";
import { getMensajesAnteriores } from "./queries";
import Pagination from "@/src/components/ui/Pagination";
import { useClientPagination } from "@/src/components/ui/use-client-pagination";
import { updateChatList, type ChatListCache } from "./chat-list-cache";
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { claveDiaLima, etiquetaDiaLima } from "@/src/lib/lima-datetime";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import EmojiPicker, {
  Theme as TemaEmojiPicker,
  type EmojiClickData,
} from "emoji-picker-react";
import type { Gif } from "gif-picker-react";
import Avatar from "@/src/components/ui/avatar/Avatar";
import Button from "@/src/components/ui/button/Button";
import Input from "@/src/components/form/input/InputField";
import { Checkbox as CasillaTemplate } from "@/src/components/tailadmin/checkbox";
import SearchInput from "@/src/components/form/input/SearchInput";
import Select from "@/src/components/form/Select";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";
import ConfirmModal from "@/src/components/ui/modal/ConfirmModal";
import { Icon } from "@/src/components/ui/Icon";
import { Spinner } from "@/src/components/ui/Spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/tailadmin/dropdown";
import { cn } from "@/src/lib/cn";
import TableAction from "@/src/components/ui/TableAction";
import TextArea from "@/src/components/form/input/TextArea";
import Label from "@/src/components/form/Label";
import { QueryError } from "@/src/components/ui/PageLoader";
import { Skeleton } from "@/src/components/ui/Skeleton";
import { queryKeys } from "@/src/lib/query/keys";
import { intervaloDeRespaldo } from "@/src/stores/tiempo-real.store";
import { useAppMutation } from "@/src/lib/query/use-app-mutation";
import { useTheme } from "@/src/context/ThemeContext";
import {
  enviarMensajeAction as enviarMensajeActionResult,
  enviarReaccionAction as enviarReaccionActionResult,
  enviarUbicacionAction as enviarUbicacionActionResult,
  enviarContactoAction as enviarContactoActionResult,
  enviarInteractivoAction as enviarInteractivoActionResult,
  notificarEscribiendoAction as notificarEscribiendoActionResult,
  bloquearContactoAction as bloquearContactoActionResult,
  reenviarMensajesLoteAction as reenviarMensajesLoteActionResult,
  eliminarMensajeAction as eliminarMensajeActionResult,
  crearLeadDesdeChatAction as crearLeadDesdeChatActionResult,
  renombrarChatAction as renombrarChatActionResult,
} from "./actions";
import { toast } from "sonner";
import RenombrarInline from "@/src/components/ui/RenombrarInline";
import HelpTooltip from "@/src/components/ui/HelpTooltip";
import { clearBorrador, setBorrador, useBorradorChat } from "./chat-borradores";
import { usePermisos } from "@/src/context/PermisosContext";
import {
  etiquetaTipoMensajeVacio,
  previewUltimoMensaje,
} from "./preview-ultimo-mensaje";
import { ChatBusquedaPanel } from "./ChatBusquedaPanel";
import CrearLeadDesdeChatModal from "./CrearLeadDesdeChatModal";
import CrearActividadAgendaModal from "@/src/modules/agenda/CrearActividadAgendaModal";
import { unwrapAction } from "@/src/lib/action-result";
import {
  crearActividadAgendaAction,
  tomarLeadAction,
} from "@/src/modules/leads/actions";
import type { CrearActividadAgendaInput } from "@/src/modules/leads/types";
import { getVisitasLead } from "@/src/modules/leads/queries";
import { getInmueble } from "@/src/modules/inmuebles/queries";
import OrigenLeadBadge from "@/src/modules/leads/OrigenLeadBadge";
import TextoWhatsApp from "./TextoWhatsApp";
import { textoWhatsAppPlano } from "./texto-whatsapp-plano";
import {
  ChatMediaLightboxProvider,
  useChatMediaLightbox,
  urlMedia,
} from "./ChatMediaLightbox";
import {
  ComposerMediaPicker,
  type StickerPackItem,
} from "./ComposerMediaPicker";
import { desbloquearAudioChat, feedbackMensajeEnviado } from "./chat-feedback";
import { GrabadorNotaVoz } from "./grabar-nota-voz";
import {
  esFavorito,
  favoritoDesdeMensaje,
  quitarFavorito,
} from "./sticker-favoritos";
import { getChat, getTemplates, getChats } from "./queries";
import {
  etiquetaConversacion,
  subtituloConversacion,
} from "./etiqueta-conversacion";
import ChatLeadInmuebleChip from "./ChatLeadInmuebleChip";
import ChatControlPanel from "./ChatControlPanel";
import { useChatControl } from "./useChatControl";
import { getControlAction } from "./control-actions";
import { puedeOperarControl, resolverControl } from "./control-types";
import { markWhatsappNotificationsReadAction as markWhatsappNotificationsReadActionResult } from "@/src/modules/notifications/actions";
import { ChatCallControls } from "@/src/modules/calls/ChatCallControls";
import ChatLlamadasStrip from "@/src/modules/calls/ChatLlamadasStrip";
import { dismissWhatsappOsNotification } from "@/src/modules/notifications/system-notifications";
import type {
  ConversacionDetalle,
  ConversacionResumen,
  ContactoMensaje,
  Interactivo,
  Mensaje,
  PlantillaWhatsApp,
  UbicacionMensaje,
} from "./types";
import { unwrapServerAction } from "@/src/lib/action-result";
import { enviarAdjunto } from "./enviar-adjunto";
const enviarMensajeAction = unwrapServerAction(enviarMensajeActionResult);
const enviarReaccionAction = unwrapServerAction(enviarReaccionActionResult);
const enviarUbicacionAction = unwrapServerAction(enviarUbicacionActionResult);
const enviarContactoAction = unwrapServerAction(enviarContactoActionResult);
const enviarInteractivoAction = unwrapServerAction(
  enviarInteractivoActionResult,
);
const notificarEscribiendoAction = unwrapServerAction(
  notificarEscribiendoActionResult,
);
const bloquearContactoAction = unwrapServerAction(bloquearContactoActionResult);
const reenviarMensajesLoteAction = unwrapServerAction(
  reenviarMensajesLoteActionResult,
);
const eliminarMensajeAction = unwrapServerAction(eliminarMensajeActionResult);
const crearLeadDesdeChatAction = unwrapServerAction(
  crearLeadDesdeChatActionResult,
);
const renombrarChatAction = unwrapServerAction(renombrarChatActionResult);
const markWhatsappNotificationsReadAction = unwrapServerAction(
  markWhatsappNotificationsReadActionResult,
);

/** Alineado con multi-forward de WhatsApp y con la validación del action. */
const MAX_MENSAJES_REENVIAR = 30;
const MAX_DESTINOS_REENVIAR = 5;
/** Respaldo si el socket falla; el vivo llega por notificacion:nueva. */
const INTERVALO_REFRESCO_MS = 30_000;
// El indicador de "escribiendo…" de Meta dura hasta 25s en el WhatsApp del
// contacto — refrescarlo cada 10s lo mantiene vivo sin gaps mientras el
// usuario sigue escribiendo, sin mandar una llamada por cada tecla.
const THROTTLE_ESCRIBIENDO_MS = 10_000;

// Mismo criterio visual que WhatsApp: 1 check = enviado, 2 checks gris =
// entregado, 2 checks AZULES = leído (si el destinatario tiene los recibos
// de lectura desactivados, Meta nunca manda "read" y se queda en
// "entregado" para siempre — no es un bug de acá, es una opción del usuario
// de WhatsApp del otro lado).
const ICONO_ESTADO: Record<string, { icon: string; className?: string }> = {
  pending: { icon: "mdi:clock-outline", className: "opacity-70" },
  enviado: { icon: "mdi:check" },
  entregado: { icon: "mdi:check-all" },
  leido: { icon: "mdi:check-all", className: "text-sky-300" },
  fallido: { icon: "mdi:alert-circle-outline", className: "text-red-300" },
  eliminado: { icon: "mdi:trash-can-outline" },
};

// Límites de carga del original: el backend comprime imágenes y videos antes
// de validar los límites finales de Meta (5 y 16 MB, respectivamente).
const LIMITES_MEDIA: Record<
  string,
  { nombre: string; maxBytes: number; mimes: string[] }
> = {
  image: {
    nombre: "imagen",
    maxBytes: 25 * 1024 * 1024,
    mimes: ["image/jpeg", "image/png"],
  },
  video: {
    nombre: "video",
    maxBytes: 100 * 1024 * 1024,
    mimes: [
      "video/mp4",
      "video/3gpp",
      "video/quicktime",
      "video/webm",
      "video/x-msvideo",
    ],
  },
  audio: {
    nombre: "audio",
    maxBytes: 16 * 1024 * 1024,
    mimes: ["audio/aac", "audio/mp4", "audio/mpeg", "audio/amr", "audio/ogg"],
  },
  document: {
    nombre: "documento",
    maxBytes: 100 * 1024 * 1024,
    mimes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
    ],
  },
  sticker: {
    nombre: "sticker animado",
    maxBytes: 500 * 1024,
    mimes: ["image/webp"],
  },
};

async function validarArchivo(file: File): Promise<string | null> {
  if (file.size === 0) return "Selecciona un archivo con contenido.";
  const categoria = Object.entries(LIMITES_MEDIA).find(([, l]) =>
    l.mimes.includes(file.type),
  );
  if (!categoria)
    return `WhatsApp no admite este tipo de archivo (${file.type || "desconocido"})`;
  const [tipo, limite] = categoria;
  let { nombre, maxBytes } = limite;
  if (tipo === "sticker" && file.size > 100 * 1024) {
    // En un WebP animado, la cabecera VP8X tiene activo el bit de animación.
    const cabecera = new Uint8Array(await file.slice(0, 21).arrayBuffer());
    const animado =
      new TextDecoder().decode(cabecera.subarray(8, 16)) === "WEBPVP8X" &&
      (cabecera[20] & 0x02) !== 0;
    if (!animado) {
      nombre = "sticker estático";
      maxBytes = 100 * 1024;
    }
  }
  if (file.size <= maxBytes) return null;
  if (tipo === "image" || tipo === "video") {
    return `El archivo original supera los ${maxBytes / (1024 * 1024)} MB permitidos para comprimirlo.`;
  }
  const maximo =
    tipo === "sticker"
      ? `${maxBytes / 1024} KB`
      : `${maxBytes / (1024 * 1024)} MB`;
  return `El archivo supera el límite de WhatsApp de ${maximo} por ${nombre}. Elige un archivo más liviano.`;
}

/** Meta no tiene type=gif: preferimos MP4 del raw de Klipy; si no, el imageUrl si es video. */
function resolverFuenteGif(
  gif: Gif,
): { url: string; mime: string; nombre: string } | null {
  const raw = gif.raw as {
    file?: Record<string, { mp4?: { url?: string }; gif?: { url?: string } }>;
  } | null;
  const calidades = ["hd", "md", "sm", "xs"] as const;
  if (raw?.file) {
    for (const q of calidades) {
      const mp4Url = raw.file[q]?.mp4?.url;
      if (mp4Url)
        return { url: mp4Url, mime: "video/mp4", nombre: `${gif.id}.mp4` };
    }
  }
  const url = gif.imageUrl;
  if (/\.mp4(\?|$)/i.test(url) || /\/mp4/i.test(url)) {
    return { url, mime: "video/mp4", nombre: `${gif.id}.mp4` };
  }
  // Sin MP4 no podemos enviar por Cloud API (image/gif no está admitido).
  return null;
}

async function descargarComoArchivo(
  url: string,
  nombre: string,
  mime: string,
): Promise<File> {
  const res = await fetch(url);
  if (!res.ok)
    throw new Error(`No se pudo descargar el archivo (${res.status})`);
  const blob = await res.blob();
  return new File([blob], nombre, {
    type: mime || blob.type || "application/octet-stream",
  });
}

function estaDentroDeVentana(
  ventanaExpiraEn: string | null | undefined,
): boolean {
  return !!ventanaExpiraEn && new Date(ventanaExpiraEn).getTime() > Date.now();
}

/** Nombres de variable {{nombre_cliente}} (o {{1}}, {{2}} en plantillas
 * legacy creadas fuera del CRM) en orden de primera aparición, sin
 * duplicados. */
function extraerVariables(texto: string | undefined): string[] {
  if (!texto) return [];
  const nombres: string[] = [];
  for (const m of texto.matchAll(/\{\{([^{}]+)\}\}/g)) {
    const nombre = m[1].trim();
    if (!nombres.includes(nombre)) nombres.push(nombre);
  }
  return nombres;
}

const ETIQUETAS_VARIABLES_PLANTILLA: Record<string, string> = {
  nombre_cliente: "Nombre del cliente",
  nombre_proyecto: "Proyecto o inmueble",
  asesor: "Asesor asignado",
  fecha_visita: "Fecha de visita",
  hora_visita: "Hora de visita",
  direccion: "Dirección",
  numero_referencia: "Número de referencia",
  monto: "Monto",
  telefono_contacto: "Teléfono del contacto",
};

function etiquetaVariablePlantilla(variable: string): string {
  if (Object.hasOwn(ETIQUETAS_VARIABLES_PLANTILLA, variable)) {
    return ETIQUETAS_VARIABLES_PLANTILLA[variable];
  }
  if (/^\d+$/.test(variable)) return `Parámetro ${variable}`;
  const texto = variable.replaceAll("_", " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatearHora(iso: string) {
  return new Date(iso).toLocaleString("es-PE", {
    timeZone: "America/Lima",
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formatearSoloHora(iso: string) {
  return new Date(iso).toLocaleTimeString("es-PE", {
    timeZone: "America/Lima",
    timeStyle: "short",
  });
}

/** Mensajes consecutivos del mismo día calendario de Lima. */
function agruparPorDia(mensajes: Mensaje[]) {
  const grupos: { clave: string; etiqueta: string; mensajes: Mensaje[] }[] = [];
  let diaAnterior: number | null | undefined;
  for (const mensaje of mensajes) {
    const dia = claveDiaLima(mensaje.fechaMensaje);
    if (grupos.length === 0 || dia !== diaAnterior) {
      grupos.push({
        // Solo el día: así, al cargar mensajes anteriores del mismo día, el
        // grupo no se vuelve a montar.
        clave: dia === null ? `sin-fecha-${mensaje.id}` : String(dia),
        etiqueta: etiquetaDiaLima(mensaje.fechaMensaje),
        mensajes: [],
      });
    }
    grupos[grupos.length - 1].mensajes.push(mensaje);
    diaAnterior = dia;
  }
  return grupos;
}

/**
 * Píldora centrada que separa los mensajes por día (Hoy, Ayer, Lunes,
 * 9/12/2026). Es sticky dentro del grupo de su día: queda fija arriba solo
 * mientras se ven mensajes de ese día y la del día siguiente la empuja.
 */
function SeparadorDia({ etiqueta }: { etiqueta: string }) {
  return (
    <div
      role="separator"
      aria-label={etiqueta}
      className="pointer-events-none sticky top-0 z-10 flex justify-center"
    >
      <span className="pointer-events-auto rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-medium leading-4 text-gray-600 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
        {etiqueta}
      </span>
    </div>
  );
}

function formatearTamano(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const ETIQUETA_TIPO_MEDIA: Record<string, string> = {
  image: "📷 Foto",
  video: "🎥 Video",
  audio: "🎵 Audio",
  document: "📄 Documento",
  sticker: "Sticker",
};

/** Texto corto para la burbujita de cita — mismo criterio que WhatsApp: el
 * texto si lo tiene, si no el caption del archivo, si no una etiqueta según
 * el tipo ("📷 Foto"…). Sirve tanto para un Mensaje completo como para el
 * MensajeCitado chico que ya viene resuelto del backend. */
function resumenCitado(citado: {
  texto: string | null;
  mediaCaption: string | null;
  tieneMedia: boolean;
  tipo: string;
}): string {
  if (citado.texto) return textoWhatsAppPlano(citado.texto);
  if (citado.mediaCaption) return textoWhatsAppPlano(citado.mediaCaption);
  if (citado.tipo === "location") return "📍 Ubicación";
  if (citado.tipo === "contacts") return "👤 Contacto";
  if (citado.tipo === "unsupported") return "Meta no envió el contenido";
  if (citado.tieneMedia)
    return ETIQUETA_TIPO_MEDIA[citado.tipo] ?? "📎 Archivo adjunto";
  return etiquetaTipoMensajeVacio(citado.tipo);
}

function ContenidoUbicacion({ ubicacion }: { ubicacion: UbicacionMensaje }) {
  const urlMapa = `https://www.google.com/maps?q=${ubicacion.latitud},${ubicacion.longitud}`;
  return (
    <a
      href={urlMapa}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2.5 rounded-lg bg-black/5 px-3 py-2.5 transition hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
    >
      <Icon name="mdi:map-marker" size={26} className="shrink-0 text-red-500" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {ubicacion.nombre ?? "Ubicación compartida"}
        </p>
        {ubicacion.direccion && (
          <p className="truncate text-xs opacity-70">{ubicacion.direccion}</p>
        )}
        <p className="text-xs opacity-70">Ver en el mapa</p>
      </div>
    </a>
  );
}

function ContenidoContactos({ contactos }: { contactos: ContactoMensaje[] }) {
  return (
    <div className="space-y-1.5">
      {contactos.map((contacto, i) => (
        <div
          key={i}
          className="flex items-center gap-2.5 rounded-lg bg-black/5 px-3 py-2.5 dark:bg-white/10"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-300 text-gray-600 dark:bg-gray-600 dark:text-gray-200">
            <Icon name="mdi:account" size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{contacto.nombre}</p>
            {contacto.telefonos[0] && (
              <p className="truncate text-xs opacity-70">
                {contacto.telefonos[0].numero}
              </p>
            )}
            {contacto.organizacion && (
              <p className="truncate text-xs opacity-70">
                {contacto.organizacion}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Meta mandó type=unsupported (p. ej. 131060) sin cuerpo — aviso para el asesor. */
function AvisoMensajeNoDisponibleMeta({
  esSaliente,
  detalle,
}: {
  esSaliente: boolean;
  detalle?: string | null;
}) {
  return (
    <div
      className={`flex gap-2 rounded-lg px-2.5 py-2 ${
        esSaliente ? "bg-white/15" : "bg-amber-50 dark:bg-amber-500/10"
      }`}
    >
      <Icon
        name="mdi:cloud-off-outline"
        size={18}
        className={`mt-0.5 shrink-0 ${
          esSaliente ? "text-white/90" : "text-amber-600 dark:text-amber-400"
        }`}
      />
      <div className="min-w-0">
        <p className="text-sm font-medium leading-snug">
          Meta no envió el contenido de este mensaje
        </p>
        <p
          className={`mt-0.5 text-xs leading-snug ${
            esSaliente ? "text-white/75" : "text-gray-600 dark:text-gray-400"
          }`}
        >
          Suele pasar en el primer mensaje o con coexistencia. Revisalo en la
          app WhatsApp Business o pedí al contacto que lo reenvíe.
        </p>
        {detalle &&
          !/meta no envió/i.test(detalle) &&
          !/currently unavailable/i.test(detalle) && (
            <p
              className={`mt-1 text-xs opacity-70 ${
                esSaliente ? "text-white/70" : ""
              }`}
            >
              {detalle}
            </p>
          )}
      </div>
    </div>
  );
}

/** Los 4 subtipos de "interactive" — siempre SALIENTES (solo el negocio
 * puede mandarlos, la Cloud API no tiene forma de mandarlos desde el lado
 * del contacto), así que no hace falta variar colores según dirección: la
 * burbuja siempre es bg-brand-500/texto blanco acá. El cuerpo del mensaje ya
 * se pinta con el bloque de texto normal (mensaje.texto = interactivo.cuerpo) —
 * esto solo agrega la parte visual de abajo (botones/lista/link/aviso). */
function ContenidoInteractivo({ interactivo }: { interactivo: Interactivo }) {
  const [listaAbierta, setListaAbierta] = useState(false);

  if (interactivo.subtipo === "button") {
    return (
      <div className="flex flex-wrap gap-1.5 border-t border-white/20 pt-2">
        {(interactivo.botones ?? []).map((b) => (
          <span
            key={b.id}
            className="rounded-full border border-white/40 bg-white/10 px-3 py-1 text-xs font-medium"
          >
            {b.titulo}
          </span>
        ))}
      </div>
    );
  }
  if (interactivo.subtipo === "list") {
    const secciones = interactivo.secciones ?? [];
    return (
      <>
        <div className="border-t border-white/20 pt-2">
          <button
            type="button"
            onClick={() => setListaAbierta(true)}
            className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/10 px-3 py-1 text-xs font-medium transition hover:bg-white/20"
          >
            <Icon name="mdi:format-list-bulleted" size={14} />
            {interactivo.botonLista ?? "Ver opciones"}
          </button>
        </div>
        <Modal
          open={listaAbierta}
          onClose={() => setListaAbierta(false)}
          header={
            <ModalHeading
              title={interactivo.botonLista ?? "Opciones"}
              description={interactivo.cuerpo}
            />
          }
        >
          <div className="space-y-4 px-6 py-2">
            {secciones.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Sin opciones
              </p>
            ) : (
              secciones.map((seccion, i) => (
                <div key={i} className="space-y-1.5">
                  {seccion.titulo && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      {seccion.titulo}
                    </p>
                  )}
                  <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-700">
                    {seccion.filas.map((f) => (
                      <li key={f.id} className="px-3.5 py-2.5">
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {f.titulo}
                        </p>
                        {f.descripcion && (
                          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                            {f.descripcion}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </Modal>
      </>
    );
  }
  if (interactivo.subtipo === "cta_url") {
    return (
      <a
        href={interactivo.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-white/40 bg-white/10 px-3 py-1.5 text-xs font-medium transition hover:bg-white/20"
      >
        <Icon name="mdi:open-in-new" size={14} />
        {interactivo.textoBoton}
      </a>
    );
  }
  return (
    <p className="mt-1 flex items-center gap-1.5 text-xs opacity-90">
      <Icon name="mdi:map-marker-radius-outline" size={14} />
      Botón para pedir ubicación
    </p>
  );
}

const TIPOS_MEDIA = new Set(["image", "video", "audio", "document", "sticker"]);

/** El backend baja el archivo de Meta DESPUÉS de avisar del mensaje (para no
 * demorar la notificación): uno reciente sin bytes casi siempre está en
 * camino y llega con el aviso "media" del socket, no perdido. */
const VENTANA_ARCHIVO_EN_CAMINO_MS = 10 * 60_000;
function archivoEnCamino(fechaMensaje: string): boolean {
  return (
    Date.now() - new Date(fechaMensaje).getTime() < VENTANA_ARCHIVO_EN_CAMINO_MS
  );
}

function ContenidoMedia({
  mensaje,
  conversacionId,
}: {
  mensaje: Mensaje;
  conversacionId: string;
}) {
  const visor = useChatMediaLightbox();
  const [vertical, setVertical] = useState(false);

  if (!mensaje.tieneMedia) {
    // Media que no se pudo descargar (caducó el media_id de Meta, etc.) —
    // no dejar "(sin texto)": mostrar etiqueta del tipo.
    if (TIPOS_MEDIA.has(mensaje.tipo)) {
      const enCamino = archivoEnCamino(mensaje.fechaMensaje);
      return (
        <p className="flex items-center gap-1.5 text-sm opacity-80">
          <Icon
            name={enCamino ? "mdi:loading" : "mdi:image-off-outline"}
            size={18}
            className={enCamino ? "animate-spin" : undefined}
          />
          {ETIQUETA_TIPO_MEDIA[mensaje.tipo] ?? "Archivo adjunto"}
          <span className="text-xs opacity-70">
            {enCamino ? "(cargando…)" : "(no disponible)"}
          </span>
        </p>
      );
    }
    return null;
  }
  const src = urlMedia(conversacionId, mensaje.id);

  if (mensaje.tipo === "sticker") {
    return (
      <button
        type="button"
        onClick={() => visor?.abrirMedia(mensaje.id)}
        className="block w-fit cursor-zoom-in text-start"
        aria-label="Ver sticker"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- viene de un proxy propio, no de un dominio remoto configurable */}
        <img
          src={src}
          alt="Sticker"
          className="max-h-56 max-w-56 object-contain drop-shadow-sm"
        />
      </button>
    );
  }
  if (mensaje.tipo === "image") {
    return (
      <button
        type="button"
        onClick={() => visor?.abrirMedia(mensaje.id)}
        className="block w-fit max-w-full cursor-zoom-in overflow-hidden rounded-xl text-start"
        aria-label="Ver imagen"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- viene de un proxy propio, no de un dominio remoto configurable */}
        <img
          src={src}
          alt={mensaje.mediaCaption ?? "Imagen"}
          onLoad={(e) => {
            const img = e.currentTarget;
            setVertical(img.naturalHeight > img.naturalWidth);
          }}
          className={
            vertical
              ? "h-auto max-h-[min(420px,60vh)] w-auto max-w-[min(100%,240px)] object-contain bg-black/5 dark:bg-black/20"
              : "h-auto max-h-72 w-auto max-w-[min(100%,320px)] object-contain bg-black/5 dark:bg-black/20"
          }
        />
      </button>
    );
  }
  if (mensaje.tipo === "video") {
    return (
      <button
        type="button"
        onClick={() => visor?.abrirMedia(mensaje.id)}
        className="group relative block w-fit max-w-full cursor-pointer overflow-hidden rounded-xl text-start"
        aria-label="Reproducir video"
      >
        <video
          src={src}
          preload="metadata"
          muted
          playsInline
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setVertical(v.videoHeight > v.videoWidth);
          }}
          className={
            vertical
              ? "block h-auto max-h-[min(420px,60vh)] w-auto max-w-[min(100%,240px)] bg-black object-contain"
              : "block h-auto max-h-72 w-auto max-w-[min(100%,320px)] bg-black object-contain"
          }
        />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/35">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white shadow-lg backdrop-blur-sm sm:h-14 sm:w-14">
            <Icon name="mdi:play" size={28} className="translate-x-0.5" />
          </span>
        </span>
      </button>
    );
  }
  if (mensaje.tipo === "audio") {
    return (
      <div className="flex items-center gap-2">
        {mensaje.mediaEsVoz && <Icon name="mdi:microphone" size={18} />}
        <audio src={src} controls className="h-10 max-w-[240px]" />
      </div>
    );
  }
  // document u otro tipo con archivo
  return (
    <a
      href={src}
      download={mensaje.mediaNombreArchivo ?? undefined}
      className="flex items-center gap-2.5 rounded-lg bg-black/5 px-3 py-2.5 transition hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
    >
      <Icon name="mdi:file-document-outline" size={28} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {mensaje.mediaNombreArchivo ?? "Documento"}
        </p>
        <p className="text-xs opacity-70">
          {formatearTamano(mensaje.mediaTamanoBytes)}
        </p>
      </div>
      <Icon name="mdi:download" size={18} className="ms-1 shrink-0" />
    </a>
  );
}

// Mismo puñado de 6 que ofrece WhatsApp real al mantener apretado un mensaje.
const EMOJIS_RAPIDOS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const ANCHO_PICKER = 320;
const ALTO_PICKER = 380;
const ANCHO_BARRA_RAPIDA = EMOJIS_RAPIDOS.length * 36 + 40;
const ALTO_BARRA_RAPIDA = 44;
const MARGEN_VIEWPORT = 8;

/**
 * Portal a document.body, posicionado con coordenadas reales de pantalla
 * (no CSS `absolute` anidado) — la lista de mensajes tiene su propio scroll
 * (`overflow-y-auto`), así que cualquier popover posicionado adentro se
 * recorta ahí sin importar el z-index. Con un portal + `position: fixed`
 * esto no pasa, sea cual sea la fila donde esté el mensaje.
 *
 * La barra rápida de 6 emojis es propia (no de la librería) — la propia
 * barra "reactions" de emoji-picker-react no está pintando sus botones acá
 * (probablemente un choque con los estilos globales del proyecto), así que
 * se arma a mano y la librería solo se usa para el picker completo detrás
 * del "+", su modo de uso más simple y más probado.
 */
function SelectorReacciones({
  anchorRef,
  onElegir,
  onCerrar,
}: {
  anchorRef: React.RefObject<HTMLElement | null>;
  onElegir: (emoji: string) => void;
  onCerrar: () => void;
}) {
  const [pickerCompleto, setPickerCompleto] = useState(false);
  const [pos, setPos] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  // useLayoutEffect, no useEffect — corre ANTES de pintar. Con useEffect el
  // primer pintado usaba la posición calculada para el tamaño anterior
  // (barra chica) y recién después se recalculaba para el picker completo,
  // provocando un salto visible al abrir "+". Así se calcula antes de que
  // el usuario vea nada.
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const alto = pickerCompleto ? ALTO_PICKER : ALTO_BARRA_RAPIDA;
    const ancho = pickerCompleto ? ANCHO_PICKER : ANCHO_BARRA_RAPIDA;
    const hayEspacioArriba = rect.top - alto - MARGEN_VIEWPORT > 0;
    const left = Math.min(
      Math.max(rect.left, MARGEN_VIEWPORT),
      window.innerWidth - ancho - MARGEN_VIEWPORT,
    );
    setPos(
      hayEspacioArriba
        ? { bottom: window.innerHeight - rect.top + MARGEN_VIEWPORT, left }
        : { top: rect.bottom + MARGEN_VIEWPORT, left },
    );
  }, [anchorRef, pickerCompleto]);

  useEffect(() => {
    function onClickFuera(e: Event) {
      const objetivo = e.target as Node;
      if (panelRef.current?.contains(objetivo)) return;
      if (anchorRef.current?.contains(objetivo)) return;
      onCerrar();
    }
    function onScroll(e: Event) {
      // Con capture:true este handler también ve el scroll INTERNO del
      // propio picker (navegar sus categorías de emoji) — eso no debe
      // cerrarlo, solo el scroll de la lista de mensajes por afuera.
      const objetivo = e.target as Node;
      if (panelRef.current?.contains(objetivo)) return;
      onCerrar();
    }
    // capture:true — la lista de mensajes puede scrollear el mensaje ancla
    // lejos de donde calculamos la posición; más simple cerrar que
    // perseguirlo con un recálculo en cada scroll.
    document.addEventListener("mousedown", onClickFuera);
    document.addEventListener("touchstart", onClickFuera, { passive: true });
    document.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onClickFuera);
      document.removeEventListener("touchstart", onClickFuera);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, [onCerrar, anchorRef]);

  if (!pos || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      className="fixed z-99999"
      style={{ top: pos.top, bottom: pos.bottom, left: pos.left }}
    >
      {pickerCompleto ? (
        <EmojiPicker
          theme={
            theme === "dark" ? TemaEmojiPicker.DARK : TemaEmojiPicker.LIGHT
          }
          onEmojiClick={(data: EmojiClickData) => onElegir(data.emoji)}
          autoFocusSearch={false}
          searchPlaceholder="Busca un emoji"
          width={ANCHO_PICKER}
          height={ALTO_PICKER}
        />
      ) : (
        <div className="flex items-center gap-0.5 rounded-full border border-gray-200 bg-white p-1 shadow-theme-lg dark:border-gray-700 dark:bg-gray-800">
          {EMOJIS_RAPIDOS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onElegir(emoji)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition hover:scale-125 hover:bg-gray-100 dark:hover:bg-white/10"
            >
              {emoji}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPickerCompleto(true)}
            title="Más emojis"
            aria-label="Ver más emojis"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 dark:text-gray-500 dark:hover:bg-white/10"
          >
            <Icon name="mdi:plus" size={18} />
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}

/**
 * Picker unificado del composer (Emoji / GIF / Stickers) — portal fijo
 * para no quedar recortado por el scroll del chat.
 */
function SelectorComposerMedia({
  abierto,
  anchorRef,
  onEmoji,
  onGif,
  onSticker,
  onSubirSticker,
  onCerrar,
}: {
  abierto: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onEmoji: (emoji: string) => void;
  onGif: (gif: Gif) => void;
  onSticker: (sticker: StickerPackItem) => void;
  onSubirSticker: () => void;
  onCerrar: () => void;
}) {
  return (
    <ComposerMediaPicker
      abierto={abierto}
      anchorRef={anchorRef}
      onEmoji={onEmoji}
      onGif={onGif}
      onSticker={onSticker}
      onSubirSticker={onSubirSticker}
      onCerrar={onCerrar}
    />
  );
}

/** "Más acciones" de un mensaje: `dropdown` de TailAdmin anclado a la flecha. */
function MenuAcciones({
  anchorRef,
  onResponder,
  onCopiar,
  onReenviar,
  onSeleccionar,
  onEliminar,
  onFavorito,
  esFavoritoSticker,
  onCerrar,
}: {
  anchorRef: React.RefObject<HTMLElement | null>;
  onResponder: () => void;
  onCopiar: () => void;
  onReenviar: () => void;
  onSeleccionar: () => void;
  onEliminar: () => void;
  onFavorito?: () => void;
  esFavoritoSticker?: boolean;
  onCerrar: () => void;
}) {
  const items: {
    icon: string;
    label: string;
    onClick: () => void;
    danger?: boolean;
  }[] = [
    { icon: "mdi:reply-outline", label: "Responder", onClick: onResponder },
    { icon: "mdi:content-copy", label: "Copiar", onClick: onCopiar },
    { icon: "mdi:share-outline", label: "Reenviar", onClick: onReenviar },
    {
      icon: "mdi:checkbox-marked-outline",
      label: "Seleccionar",
      onClick: onSeleccionar,
    },
  ];
  if (onFavorito) {
    items.push({
      icon: esFavoritoSticker ? "mdi:star" : "mdi:star-outline",
      label: esFavoritoSticker ? "Quitar de favoritos" : "Añadir a favoritos",
      onClick: onFavorito,
    });
  }
  items.push({
    icon: "mdi:trash-can-outline",
    label: "Eliminar del CRM",
    onClick: onEliminar,
    danger: true,
  });

  return (
    <DropdownMenu
      open
      onOpenChange={(abierto) => {
        if (!abierto) onCerrar();
      }}
    >
      <DropdownMenuContent
        anchor={anchorRef}
        side="top"
        align="end"
        className="w-52"
      >
        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            variant={item.danger ? "destructive" : "default"}
            onClick={item.onClick}
            className="py-2"
          >
            <Icon name={item.icon} size={18} />
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Menú "+" del composer: abre hacia arriba porque el botón vive al pie de la pantalla. */
function MenuAdjuntar({
  onAbrir,
  onArchivo,
  onUbicacion,
  onContacto,
  onInteractivo,
}: {
  onAbrir: () => void;
  onArchivo: () => void;
  onUbicacion: () => void;
  onContacto: () => void;
  onInteractivo: () => void;
}) {
  const opciones = [
    {
      icon: "mdi:file-document-outline",
      label: "Documento o archivo",
      onClick: onArchivo,
    },
    {
      icon: "mdi:map-marker-outline",
      label: "Ubicación",
      onClick: onUbicacion,
    },
    { icon: "mdi:account-outline", label: "Contacto", onClick: onContacto },
    {
      icon: "mdi:gesture-tap-button",
      label: "Mensaje interactivo",
      onClick: onInteractivo,
    },
  ];

  return (
    <DropdownMenu
      onOpenChange={(abierto) => {
        if (abierto) onAbrir();
      }}
    >
      <DropdownMenuTrigger
        render={
          <TableAction
            icon="mdi:plus"
            label="Adjuntar"
            className="size-11 [&_svg]:size-6!"
          />
        }
      />
      <DropdownMenuContent side="top" align="start" className="w-60">
        {opciones.map((opcion) => (
          <DropdownMenuItem key={opcion.label} onClick={opcion.onClick}>
            <Icon name={opcion.icon} size={20} />
            {opcion.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Burbuja({
  mensaje,
  conversacionId,
  nombreContacto,
  animarEntrada,
  resaltado,
  onResponder,
  onReenviar,
  onEliminar,
  onSeleccionarParaReenvio,
  modoSeleccion,
  seleccionado,
  onToggleSeleccion,
  puedeEnviar = true,
  beforeEnviar,
}: {
  puedeEnviar?: boolean;
  beforeEnviar?: () => Promise<void>;
  mensaje: Mensaje;
  conversacionId: string;
  nombreContacto: string;
  animarEntrada?: boolean;
  resaltado?: boolean;
  onResponder: (mensaje: Mensaje) => void;
  onReenviar: (mensaje: Mensaje) => void;
  onEliminar: (mensaje: Mensaje) => void;
  onSeleccionarParaReenvio?: (mensaje: Mensaje) => void;
  modoSeleccion?: boolean;
  seleccionado?: boolean;
  onToggleSeleccion?: () => void;
}) {
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [favoritoCargado, setEsFavoritoSticker] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const chevronRef = useRef<HTMLButtonElement>(null);
  const esSaliente = mensaje.direccion === "saliente";
  const eliminado = mensaje.estadoEntrega === "eliminado";
  const tieneReaccion = Boolean(
    mensaje.reaccionAgente || mensaje.reaccionCliente,
  );
  const puedeFavorito =
    !eliminado && mensaje.tipo === "sticker" && mensaje.tieneMedia;
  // Derivado: si deja de ser sticker con media, nunca se muestra como favorito.
  const esFavoritoSticker = puedeFavorito && favoritoCargado;

  useEffect(() => {
    if (!puedeFavorito) return;
    let cancelado = false;
    void esFavorito(mensaje.id).then((v) => {
      if (!cancelado) setEsFavoritoSticker(v);
    });
    return () => {
      cancelado = true;
    };
  }, [puedeFavorito, mensaje.id]);

  const reaccionar = useAppMutation({
    beforeMutation: beforeEnviar,
    mutationFn: (emoji: string) => {
      if (!puedeEnviar) throw new Error("No tienes el control para responder");
      return enviarReaccionAction(conversacionId, mensaje.id, emoji);
    },
    invalidateKeys: [queryKeys.whatsappChat(conversacionId)],
    silent: true,
  });

  function textoParaCopiar(): string {
    return (
      mensaje.texto ??
      mensaje.mediaCaption ??
      resumenCitado({
        texto: mensaje.texto,
        mediaCaption: mensaje.mediaCaption,
        tieneMedia: mensaje.tieneMedia,
        tipo: mensaje.tipo,
      })
    );
  }

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => {
        setMenuAbierto(false);
        setSelectorAbierto((v) => !v);
      }}
      className="flex h-8 w-8 shrink-0 items-center justify-center self-center rounded-full text-gray-400 transition hover:bg-gray-100 md:h-7 md:w-7 md:opacity-0 md:group-hover:opacity-100 dark:text-gray-500 dark:hover:bg-white/10"
      disabled={!puedeEnviar}
      aria-label="Reaccionar"
      title="Reaccionar"
    >
      <Icon name="mdi:emoticon-outline" size={17} />
    </button>
  );

  const chevron = (
    <button
      ref={chevronRef}
      type="button"
      onClick={() => {
        setSelectorAbierto(false);
        setMenuAbierto((v) => !v);
      }}
      className="flex h-8 w-8 shrink-0 items-center justify-center self-center rounded-full text-gray-400 transition hover:bg-gray-100 md:h-7 md:w-7 md:opacity-0 md:group-hover:opacity-100 dark:text-gray-500 dark:hover:bg-white/10"
      aria-label="Más acciones"
      title="Más acciones"
    >
      <Icon name="mdi:chevron-down" size={17} />
    </button>
  );

  // Mismo orden que WhatsApp real: el desplegable pegado al lado de afuera
  // de la burbuja, la carita de reaccionar entre el desplegable y la burbuja.
  const grupoAcciones = !modoSeleccion ? (
    <div className="flex shrink-0 items-center gap-0.5">
      {esSaliente ? (
        <>
          {chevron}
          {trigger}
        </>
      ) : (
        <>
          {trigger}
          {chevron}
        </>
      )}
    </div>
  ) : null;

  const checkboxSeleccion = modoSeleccion ? (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
        seleccionado
          ? "border-brand-500 bg-brand-500 text-white"
          : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900"
      }`}
      aria-hidden
    >
      {seleccionado ? <Icon name="mdi:check" size={14} /> : null}
    </span>
  ) : null;

  const esSticker =
    !eliminado && mensaje.tipo === "sticker" && mensaje.tieneMedia;
  const esMediaVisual =
    !eliminado &&
    mensaje.tieneMedia &&
    (mensaje.tipo === "image" || mensaje.tipo === "video");
  const preferirMenosMovimiento = useReducedMotion();

  return (
    <motion.div
      id={`mensaje-${mensaje.id}`}
      data-mensaje-id={mensaje.id}
      className={`group flex w-full min-w-0 max-w-full items-center gap-1 scroll-mt-4 rounded-2xl transition-[background-color,box-shadow] duration-500 sm:gap-2 ${
        esSaliente ? "justify-end" : "justify-start"
      } ${modoSeleccion ? "cursor-pointer" : ""} ${
        resaltado
          ? "bg-brand-500/15 ring-2 ring-brand-500/50 dark:bg-brand-500/20"
          : ""
      }`}
      style={{ transformOrigin: esSaliente ? "bottom right" : "bottom left" }}
      initial={
        animarEntrada && !preferirMenosMovimiento
          ? { opacity: 0, y: 14, scale: 0.88, x: esSaliente ? 18 : -12 }
          : false
      }
      animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
      transition={
        preferirMenosMovimiento
          ? { duration: 0 }
          : { type: "spring", stiffness: 520, damping: 28, mass: 0.65 }
      }
      onClick={modoSeleccion ? onToggleSeleccion : undefined}
      role={modoSeleccion ? "checkbox" : undefined}
      aria-checked={modoSeleccion ? Boolean(seleccionado) : undefined}
    >
      {checkboxSeleccion}
      {esSaliente && grupoAcciones}
      <div
        className={`relative min-w-0 text-sm ${
          esSticker
            ? "max-w-[calc(100%-4.5rem)] space-y-1 px-1 py-1 sm:max-w-[75%]"
            : esMediaVisual
              ? `w-fit max-w-[min(100%,calc(100%-4.5rem))] space-y-1 overflow-hidden rounded-2xl p-1 sm:max-w-[min(75%,280px)] ${
                  esSaliente
                    ? "bg-brand-500 text-white"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                }`
              : `max-w-[calc(100%-4.5rem)] space-y-1.5 rounded-2xl px-3 py-2.5 sm:max-w-[75%] sm:px-4 ${
                  esSaliente
                    ? "bg-brand-500 text-white"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                }`
        } ${tieneReaccion || reaccionar.isPending ? "mb-2.5" : ""} ${
          modoSeleccion && seleccionado ? "ring-2 ring-brand-400/70" : ""
        }`}
      >
        {eliminado ? (
          <p className="flex items-center gap-1.5 italic opacity-70">
            <Icon name="mdi:cancel" size={16} />
            Este mensaje fue eliminado
          </p>
        ) : (
          <>
            {mensaje.tipo === "template" && mensaje.plantillaNombre ? (
              <p className="flex items-center gap-1 px-2 pt-1 text-xs opacity-80">
                <Icon name="mdi:script-text-outline" size={14} />
                Plantilla: {mensaje.plantillaNombre}
              </p>
            ) : null}
            {(mensaje.tipo === "button_reply" ||
              mensaje.tipo === "list_reply") && (
              <p className="flex items-center gap-1 text-xs opacity-80">
                <Icon
                  name={
                    mensaje.tipo === "button_reply"
                      ? "mdi:gesture-tap-button"
                      : "mdi:format-list-bulleted"
                  }
                  size={14}
                />
                {mensaje.tipo === "button_reply"
                  ? "Tocó un botón"
                  : "Eligió de la lista"}
              </p>
            )}
            {mensaje.respondeA && (
              <div
                className={`rounded-md border-s-4 px-2 py-1 text-xs ${
                  esSaliente
                    ? "border-white/50 bg-white/10"
                    : "border-brand-500 bg-black/5 dark:bg-white/5"
                } ${esMediaVisual ? "mx-1 mt-1" : ""}`}
              >
                <p
                  className={`font-medium ${esSaliente ? "text-white/90" : "text-brand-500"}`}
                >
                  {mensaje.respondeA.direccion === "saliente"
                    ? "Tú"
                    : nombreContacto}
                </p>
                <p
                  className={`truncate ${esSaliente ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}
                >
                  {resumenCitado(mensaje.respondeA)}
                </p>
              </div>
            )}
            <ContenidoMedia mensaje={mensaje} conversacionId={conversacionId} />
            {mensaje.ubicacion && (
              <ContenidoUbicacion ubicacion={mensaje.ubicacion} />
            )}
            {mensaje.contactos && mensaje.contactos.length > 0 && (
              <ContenidoContactos contactos={mensaje.contactos} />
            )}
            {mensaje.tipo === "unsupported" ? (
              <AvisoMensajeNoDisponibleMeta
                esSaliente={esSaliente}
                detalle={mensaje.texto}
              />
            ) : (
              (mensaje.texto || mensaje.mediaCaption) && (
                <div
                  className={`text-sm leading-relaxed break-words [overflow-wrap:anywhere] ${
                    esMediaVisual ? "px-2 pt-0.5" : ""
                  }`}
                >
                  <TextoWhatsApp
                    texto={mensaje.texto ?? mensaje.mediaCaption ?? ""}
                  />
                </div>
              )
            )}
            {mensaje.interactivo && (
              <ContenidoInteractivo interactivo={mensaje.interactivo} />
            )}
            {mensaje.tipo !== "unsupported" &&
              !mensaje.tieneMedia &&
              !TIPOS_MEDIA.has(mensaje.tipo) &&
              !mensaje.texto &&
              !mensaje.mediaCaption &&
              !mensaje.ubicacion &&
              !mensaje.contactos?.length &&
              !mensaje.interactivo && (
                <p className="whitespace-pre-wrap break-words opacity-70">
                  {etiquetaTipoMensajeVacio(mensaje.tipo, mensaje.mediaEsVoz)}
                </p>
              )}
          </>
        )}
        <div
          className={`flex items-center justify-end gap-1 text-xs ${
            esSticker
              ? "text-gray-500 dark:text-gray-400"
              : esMediaVisual
                ? "px-2 pb-0.5 opacity-70"
                : "opacity-70"
          }`}
        >
          {esSaliente && (
            <span title="Autor del mensaje">
              {mensaje.autorTipo === "BOT"
                ? "Bot IA"
                : mensaje.autorTipo === "SYSTEM"
                  ? "Sistema · agenda"
                  : mensaje.autorTipo === "HUMAN"
                    ? "Asesor"
                    : mensaje.autorTipo === "EXTERNAL"
                      ? "WhatsApp externo"
                      : "Autor sin verificar"}{" "}
              ·{" "}
            </span>
          )}
          {!eliminado && mensaje.fechaEdicion && (
            <span title={`Editado ${formatearHora(mensaje.fechaEdicion)}`}>
              editado
            </span>
          )}
          <time
            dateTime={mensaje.fechaMensaje}
            title={formatearHora(mensaje.fechaMensaje)}
          >
            {formatearSoloHora(mensaje.fechaMensaje)}
          </time>
          {esSaliente &&
            (() => {
              const estado = mensaje.estadoEntrega
                ? ICONO_ESTADO[mensaje.estadoEntrega]
                : undefined;
              return (
                <Icon
                  name={estado?.icon ?? "mdi:clock-outline"}
                  size={14}
                  className={estado?.className}
                />
              );
            })()}
        </div>

        {!eliminado && (tieneReaccion || reaccionar.isPending) && (
          <div
            className={`absolute -bottom-2.5 flex items-center gap-0.5 ${esSaliente ? "inset-e-2" : "inset-s-2"}`}
          >
            {mensaje.reaccionCliente && (
              <span className="flex h-5 items-center rounded-full border border-gray-100 bg-white px-1 text-xs shadow-theme-xs dark:border-gray-700 dark:bg-gray-900">
                {mensaje.reaccionCliente}
              </span>
            )}
            {reaccionar.isPending ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gray-100 bg-white shadow-theme-xs dark:border-gray-700 dark:bg-gray-900">
                <Spinner size={11} />
              </span>
            ) : (
              mensaje.reaccionAgente && (
                <button
                  type="button"
                  onClick={() => reaccionar.mutate("")}
                  title="Sacar tu reacción"
                  className="flex h-5 items-center rounded-full border border-gray-100 bg-white px-1 text-xs shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
                >
                  {mensaje.reaccionAgente}
                </button>
              )
            )}
          </div>
        )}

        {!eliminado && selectorAbierto && !modoSeleccion && (
          <SelectorReacciones
            anchorRef={triggerRef}
            onElegir={(emoji) => {
              reaccionar.mutate(emoji === mensaje.reaccionAgente ? "" : emoji);
              setSelectorAbierto(false);
            }}
            onCerrar={() => setSelectorAbierto(false)}
          />
        )}

        {menuAbierto && !modoSeleccion && (
          <MenuAcciones
            anchorRef={chevronRef}
            onResponder={() => {
              onResponder(mensaje);
              setMenuAbierto(false);
            }}
            onCopiar={() => {
              void navigator.clipboard.writeText(textoParaCopiar());
              setMenuAbierto(false);
            }}
            onReenviar={() => {
              onReenviar(mensaje);
              setMenuAbierto(false);
            }}
            onSeleccionar={() => {
              onSeleccionarParaReenvio?.(mensaje);
              setMenuAbierto(false);
            }}
            esFavoritoSticker={esFavoritoSticker}
            onFavorito={
              puedeFavorito
                ? () => {
                    void (async () => {
                      try {
                        if (esFavoritoSticker) {
                          await quitarFavorito(mensaje.id);
                          setEsFavoritoSticker(false);
                        } else {
                          await favoritoDesdeMensaje({
                            mensajeId: mensaje.id,
                            conversacionId,
                            nombre: "Sticker",
                          });
                          setEsFavoritoSticker(true);
                        }
                        window.dispatchEvent(
                          new Event("crm-sticker-favoritos-changed"),
                        );
                      } catch {
                        // Silencioso: el menú ya se cierra; el usuario puede reintentar.
                      }
                      setMenuAbierto(false);
                    })();
                  }
                : undefined
            }
            onEliminar={() => {
              onEliminar(mensaje);
              setMenuAbierto(false);
            }}
            onCerrar={() => setMenuAbierto(false)}
          />
        )}
      </div>
      {!esSaliente && grupoAcciones}
    </motion.div>
  );
}

export default function ChatDetailView({
  id,
  inmueblesHabilitado = false,
  usuarioId = "",
}: {
  id: string;
  inmueblesHabilitado?: boolean;
  usuarioId?: string;
}) {
  const queryClient = useQueryClient();
  /** Borrador = store Zustand (única fuente de verdad). Sin estado local paralelo. */
  const puede = usePermisos();
  const gestionaTodos = puede("chats.gestionar_todos");
  const usaLlamadas = puede("llamadas.usar");
  const texto = useBorradorChat(id);
  const textoRef = useRef(texto);
  // Copia para handlers/rAF; se actualiza tras el render (no durante).
  useLayoutEffect(() => {
    textoRef.current = texto;
  }, [texto]);
  const [seleccionPlantilla, setSeleccionPlantilla] = useState<{
    clave: string;
    seleccionadaEn: number;
  } | null>(null);
  const [valoresVariables, setValoresVariables] = useState<
    Record<string, string>
  >({});
  const [archivo, setArchivo] = useState<File | null>(null);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [validandoArchivo, setValidandoArchivo] = useState(false);
  const seleccionArchivoRef = useRef(0);
  const [respondiendoA, setRespondiendoA] = useState<Mensaje | null>(null);
  const [modoSeleccionReenvio, setModoSeleccionReenvio] = useState(false);
  const [idsReenvio, setIdsReenvio] = useState<string[]>([]);
  const [modalReenvioAbierto, setModalReenvioAbierto] = useState(false);
  const [destinoReenvioIds, setDestinoReenvioIds] = useState<string[]>([]);
  const [busquedaDestinoReenvio, setBusquedaDestinoReenvio] = useState("");
  const [pickerEmojiAbierto, setPickerEmojiAbierto] = useState(false);
  const [idsAnimarEntrada, setIdsAnimarEntrada] = useState<Set<string>>(
    () => new Set(),
  );
  const [pulsarEnviar, setPulsarEnviar] = useState(false);
  const [grabandoVoz, setGrabandoVoz] = useState(false);
  const [segundosVoz, setSegundosVoz] = useState(0);
  const grabadorVozRef = useRef<GrabadorNotaVoz | null>(null);
  const timerVozRef = useRef<number | null>(null);
  const mensajesVistosRef = useRef<Set<string>>(new Set());
  const conversacionAnimRef = useRef<string | null>(null);
  const [modalUbicacionAbierto, setModalUbicacionAbierto] = useState(false);
  const [ubicLat, setUbicLat] = useState("");
  const [ubicLng, setUbicLng] = useState("");
  const [ubicNombre, setUbicNombre] = useState("");
  const [ubicDireccion, setUbicDireccion] = useState("");
  const [ubicGeoError, setUbicGeoError] = useState<string | null>(null);
  const [obteniendoUbicacion, setObteniendoUbicacion] = useState(false);
  const [modalContactoAbierto, setModalContactoAbierto] = useState(false);
  const [contactoNombre, setContactoNombre] = useState("");
  const [contactoTelefono, setContactoTelefono] = useState("");
  const [contactoOrganizacion, setContactoOrganizacion] = useState("");
  const [modalInteractivoAbierto, setModalInteractivoAbierto] = useState(false);
  const [busquedaAbierta, setBusquedaAbierta] = useState(false);
  const [modalCrearLeadAbierto, setModalCrearLeadAbierto] = useState(false);
  const [modalActividadAbierto, setModalActividadAbierto] = useState(false);
  const [modalInmuebleAbierto, setModalInmuebleAbierto] = useState(false);
  const [confirmacionChat, setConfirmacionChat] = useState<
    null | "tomar" | "bloquear" | "desbloquear"
  >(null);
  const [mensajeAEliminar, setMensajeAEliminar] = useState<string | null>(null);
  const [menuAccionesAbierto, setMenuAccionesAbierto] = useState(false);
  const [mensajeResaltadoId, setMensajeResaltadoId] = useState<string | null>(
    null,
  );
  const [mostrarIrAlFondo, setMostrarIrAlFondo] = useState(false);
  const resaltadoTimerRef = useRef<number | null>(null);
  const [interSubtipo, setInterSubtipo] =
    useState<Interactivo["subtipo"]>("button");
  const [interCuerpo, setInterCuerpo] = useState("");
  const [interPie, setInterPie] = useState("");
  const [interBotones, setInterBotones] = useState<string[]>([""]);
  const [interBotonLista, setInterBotonLista] = useState("");
  const [interFilas, setInterFilas] = useState<
    { titulo: string; descripcion: string }[]
  >([{ titulo: "", descripcion: "" }]);
  const [interTextoBoton, setInterTextoBoton] = useState("");
  const [interUrl, setInterUrl] = useState("");
  const listaRef = useRef<HTMLDivElement>(null);
  const contenidoListaRef = useRef<HTMLDivElement>(null);
  /** Si el usuario está cerca del fondo, seguimos pegando el scroll al último mensaje. */
  const pegarAlFondoRef = useRef(true);
  const conversacionScrollRef = useRef<string | null>(null);
  const inputArchivoRef = useRef<HTMLInputElement>(null);
  const inputStickerRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const botonEmojiRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const ultimoEscribiendoRef = useRef(0);

  function actualizarTexto(valor: string) {
    // Persistencia inmediata en el store — vacío elimina la clave.
    setBorrador(id, valor);
    if (
      valor.trim() &&
      Date.now() - ultimoEscribiendoRef.current > THROTTLE_ESCRIBIENDO_MS
    ) {
      ultimoEscribiendoRef.current = Date.now();
      notificarEscribiendoAction(id).catch(() => undefined);
    }
  }

  // Al cambiar de chat la página remonta este componente (key={id} en
  // app/(app)/chats/[id]/page.tsx): la UI auxiliar ya arranca limpia y el
  // texto vive en el store.

  /**
   * Red de seguridad al salir del chat: si el composer está vacío en el DOM,
   * el borrador NO puede sobrevivir en el store (cubre desync / races).
   */
  useEffect(() => {
    const conversacionId = id;
    const textarea = textareaRef.current;
    return () => {
      const valorDom = textarea?.value;
      if (valorDom !== undefined && !valorDom.trim()) {
        clearBorrador(conversacionId);
      }
    };
  }, [id]);

  function insertarEmojiEnTexto(emoji: string) {
    const el = textareaRef.current;
    const actual = textoRef.current;
    const inicio = el?.selectionStart ?? actual.length;
    const fin = el?.selectionEnd ?? actual.length;
    const siguiente = actual.slice(0, inicio) + emoji + actual.slice(fin);
    actualizarTexto(siguiente);
    // Restaurar el cursor justo después del emoji insertado.
    requestAnimationFrame(() => {
      const cursor = inicio + emoji.length;
      el?.focus();
      el?.setSelectionRange(cursor, cursor);
    });
  }

  const chatQuery = useQuery<ConversacionDetalle>({
    queryKey: queryKeys.whatsappChat(id),
    queryFn: async () =>
      mergeMessageHistory(
        await getChat(id),
        queryClient.getQueryData<ConversacionDetalle>(
          queryKeys.whatsappChat(id),
        ),
      ),
    // Mensajes en vivo vía socket ("whatsapp:chat"); el polling es respaldo
    // y se espacia mientras el socket está conectado.
    staleTime: 5_000,
    refetchInterval: () => intervaloDeRespaldo(INTERVALO_REFRESCO_MS),
  });

  const anteriores = useMutation({
    mutationFn: async () => {
      const before = chatQuery.data?.mensajes[0]?.id;
      if (!before) throw new Error("No hay mensajes anteriores");
      return getMensajesAnteriores(id, before);
    },
    onSuccess: (result) => {
      const current = result.id === id;
      const list = current ? listaRef.current : null;
      const height = list?.scrollHeight ?? 0;
      const top = list?.scrollTop ?? 0;
      if (current) {
        pegarAlFondoRef.current = false;
        for (const message of result.mensajes)
          mensajesVistosRef.current.add(message.id);
      }
      queryClient.setQueryData<ConversacionDetalle>(
        queryKeys.whatsappChat(result.id),
        (previous) => {
          if (!previous) return previous;
          const ids = new Set(previous.mensajes.map((message) => message.id));
          return {
            ...previous,
            hayMensajesAnteriores: result.hayMensajesAnteriores,
            mensajes: [
              ...result.mensajes.filter((message) => !ids.has(message.id)),
              ...previous.mensajes,
            ],
          };
        },
      );
      requestAnimationFrame(() => {
        if (list) list.scrollTop = top + list.scrollHeight - height;
      });
    },
  });

  const controlQuery = useChatControl(id);
  const envioBloqueadoPorControl =
    controlQuery.isError ||
    !puedeOperarControl(
      controlQuery.data,
      usuarioId,
      gestionaTodos,
      chatQuery.data?.lead?.asignadoUsuarioId,
    ) ||
    controlQuery.data?.modoAtencion === "TOMANDO_CONTROL";
  async function asegurarEnvioControl() {
    const estado = resolverControl(await getControlAction(id));
    if (
      !puedeOperarControl(
        estado,
        usuarioId,
        gestionaTodos,
        chatQuery.data?.lead?.asignadoUsuarioId,
      ) ||
      estado.modoAtencion === "TOMANDO_CONTROL"
    ) {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.whatsappControl(id),
      });
      throw new Error(
        "El control de atención cambió. Revisa el responsable antes de enviar.",
      );
    }
  }
  const sincronizandoMensajes = chatQuery.isFetching && !chatQuery.isLoading;

  // Al abrir el chat el backend pone noLeidos=0 — reflejamos ya en la lista
  // para que el badge azul desaparezca sin esperar el poll de 15s.
  // También sincronizamos el preview (Imagen/Audio/…) cuando llegan ecos.
  // No invalidar unread-count en cada poll del chat (saturaba el pool Prisma).
  const unreadInvalidadoParaId = useRef<string | null>(null);
  useEffect(() => {
    if (!chatQuery.isSuccess || !chatQuery.data) return;
    const mensajes = chatQuery.data.mensajes;
    const ultimo = mensajes.length > 0 ? mensajes[mensajes.length - 1] : null;
    const preview = ultimo
      ? previewUltimoMensaje(ultimo)
      : chatQuery.data.ultimoMensajeTexto;

    queryClient.setQueriesData<ChatListCache>(
      { queryKey: ["whatsapp", "chats", "list"] },
      (prev) =>
        updateChatList(prev, (items) => {
          return items
            .map((c) =>
              c.id === id
                ? {
                    ...c,
                    noLeidos: 0,
                    ultimoMensajeTexto: preview ?? c.ultimoMensajeTexto,
                    ultimoMensajeEn: ultimo?.fechaMensaje ?? c.ultimoMensajeEn,
                  }
                : c,
            )
            .sort((a, b) => {
              const ta = a.ultimoMensajeEn
                ? new Date(a.ultimoMensajeEn).getTime()
                : 0;
              const tb = b.ultimoMensajeEn
                ? new Date(b.ultimoMensajeEn).getTime()
                : 0;
              return tb - ta;
            });
        }),
    );
    if (unreadInvalidadoParaId.current !== id) {
      unreadInvalidadoParaId.current = id;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.whatsappChatsUnreadCount,
      });
      // Backend ya puso noLeidos=0 al GET del chat — quitar toast del SO agrupado.
      dismissWhatsappOsNotification(id);
      void markWhatsappNotificationsReadAction(id)
        .then(() => {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.notificationsAll,
          });
          void queryClient.invalidateQueries({
            queryKey: queryKeys.notificationsUnreadCount,
          });
        })
        .catch(() => {
          /* fire-and-forget: el socket / próximo refetch corrigen */
        });
    }
  }, [chatQuery.isSuccess, chatQuery.data, id, queryClient]);

  const dentroDeVentana = estaDentroDeVentana(chatQuery.data?.ventanaExpiraEn);

  const templatesQuery = useQuery<PlantillaWhatsApp[]>({
    queryKey: queryKeys.whatsappTemplates,
    queryFn: getTemplates,
    enabled: !dentroDeVentana,
  });

  const plantilla = templatesQuery.data?.find(
    (p) => `${p.nombre}:${p.idioma}` === seleccionPlantilla?.clave,
  );
  const variables = extraerVariables(plantilla?.cuerpoTexto);
  const valorVariable = (nombre: string) =>
    Object.hasOwn(valoresVariables, nombre) ? valoresVariables[nombre] : "";
  const parametrosCompletos = variables.every(
    (nombre) => valorVariable(nombre).trim().length > 0,
  );
  const leadPlantilla = chatQuery.data?.lead;
  const esPlantillaVisita =
    variables.includes("fecha_visita") || variables.includes("hora_visita");
  const visitasPlantilla = useQuery({
    queryKey: [...queryKeys.leadVisitas(leadPlantilla?.id ?? ""), 1],
    queryFn: () => getVisitasLead(leadPlantilla!.id, 1),
    enabled: !dentroDeVentana && esPlantillaVisita && !!leadPlantilla,
  });
  const fechaConsultaVisitas = Math.max(
    seleccionPlantilla?.seleccionadaEn ?? 0,
    visitasPlantilla.dataUpdatedAt,
  );
  const visitaPlantilla = esPlantillaVisita
    ? // El historial está ordenado de la fecha más lejana a la más cercana.
      visitasPlantilla.data?.data
        .filter(
          (visita) =>
            visita.estado === "PROGRAMADA" &&
            Date.parse(visita.programadaEn) >= fechaConsultaVisitas,
        )
        .pop()
    : undefined;
  const inmuebleInteres = leadPlantilla?.inmuebleInteres;
  const inmueblePlantillaId = visitaPlantilla
    ? visitaPlantilla.modalidad === "PRESENCIAL"
      ? (visitaPlantilla.inmueble?.id ?? visitaPlantilla.inmuebleId)
      : null
    : esPlantillaVisita
      ? null
      : inmuebleInteres?.id;
  const inmueblePlantilla = useQuery({
    queryKey: queryKeys.inmueble(inmueblePlantillaId ?? ""),
    queryFn: () => getInmueble(inmueblePlantillaId!),
    enabled:
      !dentroDeVentana &&
      inmueblesHabilitado &&
      !!inmueblePlantillaId &&
      variables.includes("direccion"),
  });
  const fechaVisita = visitaPlantilla
    ? new Date(visitaPlantilla.programadaEn)
    : null;
  const sugerenciasPlantilla: Record<string, string | undefined | null> = {
    nombre_cliente:
      leadPlantilla?.nombre?.trim() || chatQuery.data?.nombreContacto,
    nombre_proyecto: visitaPlantilla
      ? visitaPlantilla.inmueble?.titulo?.trim() ||
        visitaPlantilla.referenciaInmueble
      : inmuebleInteres?.titulo,
    asesor: leadPlantilla?.asignado?.nombre,
    telefono_contacto: chatQuery.data?.waId
      ? `+${chatQuery.data.waId}`
      : undefined,
    fecha_visita: fechaVisita?.toLocaleDateString("es-PE", {
      timeZone: "America/Lima",
      dateStyle: "long",
    }),
    hora_visita: fechaVisita?.toLocaleTimeString("es-PE", {
      timeZone: "America/Lima",
      timeStyle: "short",
    }),
    direccion: inmueblePlantilla.data?.direccion,
  };
  const vistaPreviaPlantilla = plantilla?.cuerpoTexto?.replace(
    /\{\{([^{}]+)\}\}/g,
    (_, nombre: string) => {
      const variable = nombre.trim();
      return (
        valorVariable(variable).trim() ||
        `[${etiquetaVariablePlantilla(variable)}]`
      );
    },
  );

  const enviar = useAppMutation({
    beforeMutation: asegurarEnvioControl,
    mutationFn: async (vars: {
      texto?: string;
      respondeAMensajeId?: string;
      plantillaNombre?: string;
      plantillaIdioma?: string;
      plantillaFormatoParametros?: string;
      parametros?: { nombre: string; valor: string }[];
    }) => {
      if (vars.plantillaNombre) {
        await enviarMensajeAction(id, {
          plantillaNombre: vars.plantillaNombre,
          plantillaIdioma: vars.plantillaIdioma,
          plantillaFormatoParametros: vars.plantillaFormatoParametros,
          parametros: vars.parametros,
        });
        return;
      }
      await enviarMensajeAction(id, {
        texto: vars.texto,
        respondeAMensajeId: vars.respondeAMensajeId,
      });
    },
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
    // Loading solo en el botón enviar — no el overlay global "Procesando…".
    silent: true,
  });

  const enviarArchivo = useAppMutation({
    beforeMutation: asegurarEnvioControl,
    mutationFn: async (vars: {
      archivo: File;
      caption?: string;
      respondeAMensajeId?: string;
    }) => {
      const formData = new FormData();
      formData.append("archivo", vars.archivo);
      if (vars.caption?.trim()) formData.append("caption", vars.caption.trim());
      if (vars.respondeAMensajeId) {
        formData.append("respondeAMensajeId", vars.respondeAMensajeId);
      }
      await enviarAdjunto(id, formData);
    },
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
    silent: true,
  });

  /** Envío inmediato de GIF/sticker/nota de voz (sin pasar por el draft del composer). */
  const enviarMediaDirecto = useAppMutation({
    beforeMutation: asegurarEnvioControl,
    mutationFn: async (input: File | { file: File; esVoz?: boolean }) => {
      const file = input instanceof File ? input : input.file;
      const esVoz = input instanceof File ? false : Boolean(input.esVoz);
      const formData = new FormData();
      formData.append("archivo", file);
      if (respondiendoA)
        formData.append("respondeAMensajeId", respondiendoA.id);
      if (esVoz) formData.append("esVoz", "1");
      await enviarAdjunto(id, formData);
    },
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
    silent: true,
  });

  function detenerTimerVoz() {
    if (timerVozRef.current !== null) {
      window.clearInterval(timerVozRef.current);
      timerVozRef.current = null;
    }
  }

  async function iniciarGrabacionVoz() {
    setErrorArchivo(null);
    setPickerEmojiAbierto(false);
    desbloquearAudioChat();
    try {
      const grabador = new GrabadorNotaVoz();
      grabadorVozRef.current = grabador;
      await grabador.iniciar();
      setGrabandoVoz(true);
      setSegundosVoz(0);
      detenerTimerVoz();
      timerVozRef.current = window.setInterval(() => {
        setSegundosVoz((s) => s + 1);
      }, 1000);
    } catch {
      grabadorVozRef.current = null;
      setErrorArchivo(
        "No se pudo acceder al micrófono. Revisa los permisos del navegador.",
      );
    }
  }

  function cancelarGrabacionVoz() {
    grabadorVozRef.current?.cancelar();
    grabadorVozRef.current = null;
    detenerTimerVoz();
    setGrabandoVoz(false);
    setSegundosVoz(0);
  }

  async function enviarGrabacionVoz() {
    const grabador = grabadorVozRef.current;
    if (!grabador) return;
    setErrorArchivo(null);
    try {
      const resultado = await grabador.detener();
      grabadorVozRef.current = null;
      detenerTimerVoz();
      setGrabandoVoz(false);
      setSegundosVoz(0);
      const error = await validarArchivo(resultado.file);
      if (error) {
        setErrorArchivo(error);
        return;
      }
      await enviarMediaDirecto.mutateAsync({
        file: resultado.file,
        esVoz: resultado.esVoz,
      });
      feedbackMensajeEnviado();
      setPulsarEnviar(true);
      window.setTimeout(() => setPulsarEnviar(false), 220);
      setRespondiendoA(null);
    } catch (e) {
      grabadorVozRef.current = null;
      detenerTimerVoz();
      setGrabandoVoz(false);
      setSegundosVoz(0);
      setErrorArchivo(
        e instanceof Error ? e.message : "No se pudo enviar la nota de voz",
      );
    }
  }

  useEffect(() => {
    return () => {
      grabadorVozRef.current?.cancelar();
      detenerTimerVoz();
    };
  }, []);

  async function enviarGifElegido(gif: Gif) {
    setErrorArchivo(null);
    const fuente = resolverFuenteGif(gif);
    if (!fuente) {
      setErrorArchivo(
        "Este GIF no trae MP4. WhatsApp Cloud API no admite GIF nativo; elige otro.",
      );
      return;
    }
    try {
      const file = await descargarComoArchivo(
        fuente.url,
        fuente.nombre,
        fuente.mime,
      );
      const error = await validarArchivo(file);
      if (error) {
        setErrorArchivo(error);
        return;
      }
      await enviarMediaDirecto.mutateAsync(file);
      feedbackMensajeEnviado();
      setPulsarEnviar(true);
      window.setTimeout(() => setPulsarEnviar(false), 220);
      setRespondiendoA(null);
    } catch (e) {
      setErrorArchivo(
        e instanceof Error ? e.message : "No se pudo enviar el GIF",
      );
    }
  }

  async function enviarStickerPack(sticker: StickerPackItem) {
    setErrorArchivo(null);
    try {
      const file = sticker.blob
        ? new File([sticker.blob], `${sticker.id}.webp`, { type: "image/webp" })
        : await descargarComoArchivo(
            sticker.src,
            `${sticker.id}.webp`,
            "image/webp",
          );
      const error = await validarArchivo(file);
      if (error) {
        setErrorArchivo(error);
        return;
      }
      await enviarMediaDirecto.mutateAsync(file);
      feedbackMensajeEnviado();
      setPulsarEnviar(true);
      window.setTimeout(() => setPulsarEnviar(false), 220);
      setRespondiendoA(null);
    } catch (e) {
      setErrorArchivo(
        e instanceof Error ? e.message : "No se pudo enviar el sticker",
      );
    }
  }

  const chatsQuery = useQuery<ConversacionResumen[]>({
    queryKey: queryKeys.whatsappChatsList("todos"),
    queryFn: () => getChats("todos"),
    enabled: modalReenvioAbierto,
  });

  const destiniosReenvioLista = useMemo(() => {
    const term = busquedaDestinoReenvio.trim().toLowerCase();
    return (chatsQuery.data ?? [])
      .filter((c) => c.id !== id)
      .map((chat) => {
        const etiqueta = etiquetaConversacion(chat);
        const enVentana =
          !chat.bloqueado && estaDentroDeVentana(chat.ventanaExpiraEn);
        return { chat, etiqueta, enVentana };
      })
      .filter(({ etiqueta, chat }) => {
        if (!term) return true;
        const wa = (chat.waId ?? "").toLowerCase();
        const user = (chat.username ?? "").toLowerCase();
        const bsuid = (chat.bsuid ?? "").toLowerCase();
        return (
          etiqueta.toLowerCase().includes(term) ||
          wa.includes(term) ||
          user.includes(term) ||
          bsuid.includes(term)
        );
      })
      .sort((a, b) => {
        // Seleccionables (ventana 24h) primero y, como WhatsApp, los chats
        // con actividad más reciente arriba.
        if (a.enVentana !== b.enVentana) return a.enVentana ? -1 : 1;
        const ta = a.chat.ultimoMensajeEn
          ? new Date(a.chat.ultimoMensajeEn).getTime()
          : 0;
        const tb = b.chat.ultimoMensajeEn
          ? new Date(b.chat.ultimoMensajeEn).getTime()
          : 0;
        return tb - ta || a.etiqueta.localeCompare(b.etiqueta, "es");
      });
  }, [busquedaDestinoReenvio, chatsQuery.data, id]);
  const forwardingPage = useClientPagination(
    destiniosReenvioLista,
    20,
    `${id}:${busquedaDestinoReenvio}`,
  );

  const bloquear = useAppMutation({
    mutationFn: (bloquearContacto: boolean) =>
      bloquearContactoAction(id, bloquearContacto),
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
  });

  const crearLeadDesdeChat = useAppMutation({
    mutationFn: (input: {
      nombre?: string;
      email?: string;
      telefono?: string;
      tipoLead?: string;
    }) => crearLeadDesdeChatAction(id, input),
    successMessage: "Lead creado y vinculado al chat",
    invalidateKeys: [
      queryKeys.whatsappChat(id),
      queryKeys.whatsappChats,
      queryKeys.leadsAll,
      queryKeys.leadsNuevosCount,
    ],
  });

  const tomarLead = useAppMutation({
    mutationFn: async () => {
      const leadId = chatQuery.data?.lead?.id;
      if (!leadId) throw new Error("No hay lead vinculado");
      return unwrapAction(await tomarLeadAction(leadId));
    },
    successMessage: "Lead tomado",
    invalidateKeys: [
      queryKeys.whatsappChat(id),
      queryKeys.whatsappChats,
      queryKeys.leadsAll,
    ],
  });

  const crearActividad = useAppMutation({
    showErrorToast: false,
    mutationFn: async (input: CrearActividadAgendaInput) =>
      unwrapAction(await crearActividadAgendaAction(input)),
    successMessage: "Actividad agendada",
    invalidateKeys: [queryKeys.leadsAgendaAll, queryKeys.leadsAll],
  });

  const eliminarMensaje = useAppMutation({
    mutationFn: (mensajeId: string) => eliminarMensajeAction(id, mensajeId),
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
  });

  function ordenarIdsPorChat(ids: string[]): string[] {
    const mensajes: Mensaje[] = chatQuery.data?.mensajes ?? [];
    const ordenChat = new Map<string, number>();
    mensajes.forEach((m, i) => ordenChat.set(m.id, i));
    return [...ids].sort(
      (a, b) => (ordenChat.get(a) ?? 0) - (ordenChat.get(b) ?? 0),
    );
  }

  const reenviar = useAppMutation({
    beforeMutation: async () => {
      for (const destino of destinoReenvioIds) {
        const estado = resolverControl(await getControlAction(destino));
        const chatDestino = chatsQuery.data?.find((c) => c.id === destino);
        if (
          estado.modoAtencion === "TOMANDO_CONTROL" ||
          !puedeOperarControl(
            estado,
            usuarioId,
            gestionaTodos,
            chatDestino?.lead?.asignadoUsuarioId,
          )
        )
          throw new Error(
            "El control de un chat de destino cambió. Revisa los destinatarios antes de reenviar.",
          );
      }
    },
    mutationFn: () => {
      if (destinoReenvioIds.length === 0 || idsReenvio.length === 0) {
        return Promise.resolve({
          enviados: 0,
          fallidos: [] as {
            conversacionDestinoId: string;
            mensajeId: string;
            error: string;
          }[],
        });
      }
      return reenviarMensajesLoteAction(
        id,
        ordenarIdsPorChat(idsReenvio),
        destinoReenvioIds,
      );
    },
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
  });

  function salirModoSeleccionReenvio() {
    setModoSeleccionReenvio(false);
    setIdsReenvio([]);
  }

  function cerrarModalReenvio() {
    setModalReenvioAbierto(false);
    setDestinoReenvioIds([]);
    setBusquedaDestinoReenvio("");
    if (!modoSeleccionReenvio) setIdsReenvio([]);
  }

  function abrirModalReenvio(ids?: string[]) {
    const seleccion = ids ?? idsReenvio;
    if (seleccion.length === 0) return;
    setIdsReenvio(ordenarIdsPorChat(seleccion));
    setDestinoReenvioIds([]);
    setBusquedaDestinoReenvio("");
    setModalReenvioAbierto(true);
  }

  function toggleDestinoReenvio(chatId: string) {
    setDestinoReenvioIds((prev) => {
      if (prev.includes(chatId)) return prev.filter((x) => x !== chatId);
      if (prev.length >= MAX_DESTINOS_REENVIAR) {
        toast.error(`Máximo ${MAX_DESTINOS_REENVIAR} chats a la vez`);
        return prev;
      }
      return [...prev, chatId];
    });
  }

  function toggleSeleccionReenvio(mensajeId: string) {
    setIdsReenvio((prev) => {
      if (prev.includes(mensajeId))
        return prev.filter((idMsg) => idMsg !== mensajeId);
      if (prev.length >= MAX_MENSAJES_REENVIAR) {
        toast.error(`Máximo ${MAX_MENSAJES_REENVIAR} mensajes`);
        return prev;
      }
      return [...prev, mensajeId];
    });
  }

  function cerrarModalUbicacion() {
    setModalUbicacionAbierto(false);
    setUbicLat("");
    setUbicLng("");
    setUbicNombre("");
    setUbicDireccion("");
    setUbicGeoError(null);
  }

  function usarUbicacionActual() {
    if (!navigator.geolocation) {
      setUbicGeoError("Tu navegador no soporta geolocalización");
      return;
    }
    setObteniendoUbicacion(true);
    setUbicGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUbicLat(String(pos.coords.latitude));
        setUbicLng(String(pos.coords.longitude));
        setObteniendoUbicacion(false);
      },
      () => {
        setUbicGeoError(
          "No se pudo obtener tu ubicación — revisa los permisos del navegador",
        );
        setObteniendoUbicacion(false);
      },
    );
  }

  const enviarUbicacion = useAppMutation({
    beforeMutation: asegurarEnvioControl,
    mutationFn: () =>
      enviarUbicacionAction(id, {
        latitud: Number(ubicLat),
        longitud: Number(ubicLng),
        nombre: ubicNombre.trim() || undefined,
        direccion: ubicDireccion.trim() || undefined,
        respondeAMensajeId: respondiendoA?.id,
      }),
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
  });

  function cerrarModalContacto() {
    setModalContactoAbierto(false);
    setContactoNombre("");
    setContactoTelefono("");
    setContactoOrganizacion("");
  }

  const enviarContacto = useAppMutation({
    beforeMutation: asegurarEnvioControl,
    mutationFn: () =>
      enviarContactoAction(id, {
        contactos: [
          {
            nombre: contactoNombre.trim(),
            telefonos: [{ numero: contactoTelefono.trim() }],
            organizacion: contactoOrganizacion.trim() || undefined,
          },
        ],
        respondeAMensajeId: respondiendoA?.id,
      }),
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
  });

  function cerrarModalInteractivo() {
    setModalInteractivoAbierto(false);
    setInterSubtipo("button");
    setInterCuerpo("");
    setInterPie("");
    setInterBotones([""]);
    setInterBotonLista("");
    setInterFilas([{ titulo: "", descripcion: "" }]);
    setInterTextoBoton("");
    setInterUrl("");
  }

  const interactivoValido =
    interCuerpo.trim().length > 0 &&
    (interSubtipo === "button"
      ? interBotones.some((t) => t.trim())
      : interSubtipo === "list"
        ? interBotonLista.trim().length > 0 &&
          interFilas.some((f) => f.titulo.trim())
        : interSubtipo === "cta_url"
          ? interTextoBoton.trim().length > 0 && interUrl.trim().length > 0
          : true);

  const enviarInteractivo = useAppMutation({
    beforeMutation: asegurarEnvioControl,
    mutationFn: () => {
      const base = {
        subtipo: interSubtipo,
        cuerpo: interCuerpo.trim(),
        pie: interPie.trim() || undefined,
        respondeAMensajeId: respondiendoA?.id,
      };
      if (interSubtipo === "button") {
        return enviarInteractivoAction(id, {
          ...base,
          botones: interBotones
            .filter((t) => t.trim())
            .map((titulo, i) => ({
              id: `boton_${i + 1}`,
              titulo: titulo.trim(),
            })),
        });
      }
      if (interSubtipo === "list") {
        return enviarInteractivoAction(id, {
          ...base,
          botonLista: interBotonLista.trim(),
          secciones: [
            {
              filas: interFilas
                .filter((f) => f.titulo.trim())
                .map((f, i) => ({
                  id: `fila_${i + 1}`,
                  titulo: f.titulo.trim(),
                  descripcion: f.descripcion.trim() || undefined,
                })),
            },
          ],
        });
      }
      if (interSubtipo === "cta_url") {
        return enviarInteractivoAction(id, {
          ...base,
          textoBoton: interTextoBoton.trim(),
          url: interUrl.trim(),
        });
      }
      return enviarInteractivoAction(id, base);
    },
    invalidateKeys: [queryKeys.whatsappChat(id), queryKeys.whatsappChats],
  });

  function scrollListaAlFondo(suave = false) {
    const lista = listaRef.current;
    if (!lista) return;
    // Asignar scrollTop (no scrollIntoView): evita desplazar el layout
    // padre y no deja animaciones smooth a medias cuando crece el contenido.
    if (suave) {
      lista.scrollTo({ top: lista.scrollHeight, behavior: "smooth" });
    } else {
      lista.scrollTop = lista.scrollHeight;
    }
    pegarAlFondoRef.current = true;
    setMostrarIrAlFondo(false);
  }

  function irAlMensaje(mensajeId: string) {
    const lista = listaRef.current;
    const nodo = lista?.querySelector<HTMLElement>(
      `[data-mensaje-id="${CSS.escape(mensajeId)}"]`,
    );
    if (!lista || !nodo) return;

    pegarAlFondoRef.current = false;
    setMostrarIrAlFondo(true);
    const listaRect = lista.getBoundingClientRect();
    const nodoRect = nodo.getBoundingClientRect();
    const top = Math.max(
      0,
      lista.scrollTop +
        (nodoRect.top - listaRect.top) -
        Math.max(48, lista.clientHeight * 0.28),
    );
    lista.scrollTo({ top, behavior: "smooth" });

    if (resaltadoTimerRef.current != null) {
      window.clearTimeout(resaltadoTimerRef.current);
    }
    setMensajeResaltadoId(mensajeId);
    resaltadoTimerRef.current = window.setTimeout(() => {
      setMensajeResaltadoId(null);
      resaltadoTimerRef.current = null;
    }, 2200);
  }

  function actualizarPegarAlFondo() {
    const lista = listaRef.current;
    if (!lista) return;
    const distancia = lista.scrollHeight - lista.scrollTop - lista.clientHeight;
    const cercaDelFondo = distancia <= 96;
    pegarAlFondoRef.current = cercaDelFondo;
    setMostrarIrAlFondo(!cercaDelFondo);
  }

  // Al abrir el chat o llegar mensajes nuevos: ir al fondo antes de pintar.
  // Antes se usaba scrollIntoView({ behavior: "smooth" }), que podía
  // scrollear ancestros y quedarse "atascado" cuando imágenes/audio
  // cambiaban la altura después del primer paint.
  useLayoutEffect(() => {
    const mensajes = chatQuery.data?.mensajes;
    if (!mensajes) return;

    const cambioConversacion = conversacionScrollRef.current !== id;
    if (cambioConversacion) {
      conversacionScrollRef.current = id;
      pegarAlFondoRef.current = true;
      setMostrarIrAlFondo(false);
      setBusquedaAbierta(false);
      setMensajeResaltadoId(null);
      scrollListaAlFondo();
      return;
    }

    if (pegarAlFondoRef.current) {
      scrollListaAlFondo();
    }
  }, [chatQuery.data?.mensajes, id]);

  useEffect(() => {
    return () => {
      if (resaltadoTimerRef.current != null) {
        window.clearTimeout(resaltadoTimerRef.current);
      }
    };
  }, []);

  // Cuando carga media (img/audio/video) el contenido crece: re-pegar al
  // fondo solo si el usuario no se fue a leer historial más arriba.
  useEffect(() => {
    const contenido = contenidoListaRef.current;
    if (!contenido || !chatQuery.isSuccess) return;

    const ro = new ResizeObserver(() => {
      if (pegarAlFondoRef.current) {
        scrollListaAlFondo();
      }
    });
    ro.observe(contenido);
    return () => ro.disconnect();
  }, [id, chatQuery.isSuccess]);

  // Animar solo mensajes nuevos (no el historial al abrir el chat).
  useEffect(() => {
    const mensajes = chatQuery.data?.mensajes;
    if (!mensajes) return;

    if (conversacionAnimRef.current !== id) {
      conversacionAnimRef.current = id;
      mensajesVistosRef.current = new Set(mensajes.map((m: Mensaje) => m.id));
      setIdsAnimarEntrada(new Set());
      return;
    }

    const nuevos = mensajes.filter(
      (m: Mensaje) => !mensajesVistosRef.current.has(m.id),
    );
    if (nuevos.length === 0) return;

    for (const m of nuevos) mensajesVistosRef.current.add(m.id);
    setIdsAnimarEntrada((prev) => {
      const next = new Set(prev);
      for (const m of nuevos) next.add(m.id);
      return next;
    });

    const timer = window.setTimeout(() => {
      setIdsAnimarEntrada((prev) => {
        const next = new Set(prev);
        for (const m of nuevos) next.delete(m.id);
        return next;
      });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [chatQuery.data?.mensajes, id]);

  function alEnviarConFeedback(onDone?: () => void) {
    return () => {
      feedbackMensajeEnviado();
      setPulsarEnviar(true);
      window.setTimeout(() => setPulsarEnviar(false), 220);
      onDone?.();
    };
  }

  /** Limpia el composer al instante (no esperar POST + refetch). */
  function limpiarComposerTexto() {
    clearBorrador(id);
    setRespondiendoA(null);
    setPickerEmojiAbierto(false);
  }

  function restaurarComposerTexto(snapshot: {
    texto: string;
    respondiendoA: Mensaje | null;
  }) {
    setBorrador(id, snapshot.texto);
    setRespondiendoA(snapshot.respondiendoA);
  }

  function appendMensajeOptimista(mensaje: Mensaje) {
    pegarAlFondoRef.current = true;
    setMostrarIrAlFondo(false);
    const preview = previewUltimoMensaje(mensaje);
    queryClient.setQueryData<ConversacionDetalle>(
      queryKeys.whatsappChat(id),
      (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          mensajes: [...prev.mensajes, mensaje],
          ultimoMensajeTexto: preview ?? prev.ultimoMensajeTexto,
          ultimoMensajeEn: mensaje.fechaMensaje,
        };
      },
    );
    queryClient.setQueriesData<ChatListCache>(
      { queryKey: ["whatsapp", "chats", "list"] },
      (prev) =>
        updateChatList(prev, (items) => {
          return items
            .map((c) =>
              c.id === id
                ? {
                    ...c,
                    ultimoMensajeTexto: preview ?? c.ultimoMensajeTexto,
                    ultimoMensajeEn: mensaje.fechaMensaje,
                  }
                : c,
            )
            .sort((a, b) => {
              const ta = a.ultimoMensajeEn
                ? new Date(a.ultimoMensajeEn).getTime()
                : 0;
              const tb = b.ultimoMensajeEn
                ? new Date(b.ultimoMensajeEn).getTime()
                : 0;
              return tb - ta;
            });
        }),
    );
  }

  function mensajeTextoOptimista(draft: string, cita: Mensaje | null): Mensaje {
    const tempId = `optimistic-${crypto.randomUUID()}`;
    return {
      id: tempId,
      wamid: tempId,
      direccion: "saliente",
      tipo: "text",
      texto: draft,
      plantillaNombre: null,
      estadoEntrega: "pending",
      autorTipo: "HUMAN",
      fechaMensaje: new Date().toISOString(),
      tieneMedia: false,
      mediaMimeType: null,
      mediaNombreArchivo: null,
      mediaCaption: null,
      mediaEsVoz: null,
      mediaTamanoBytes: null,
      reaccionAgente: null,
      reaccionCliente: null,
      respondeA: cita
        ? {
            id: cita.id,
            direccion: cita.direccion,
            tipo: cita.tipo,
            texto: cita.texto,
            tieneMedia: cita.tieneMedia,
            mediaCaption: cita.mediaCaption,
          }
        : null,
      ubicacion: null,
      contactos: null,
      fechaEdicion: null,
      interactivo: null,
    };
  }

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.whatsappChats });
    };
  }, [queryClient]);

  if (chatQuery.isLoading) {
    return (
      <div
        className="flex h-full min-h-0 flex-col"
        role="status"
        aria-label="Cargando conversación"
      >
        <div
          data-tour="chat-contact"
          className="flex shrink-0 items-center gap-2 border-b border-gray-100 px-2 py-2.5 dark:border-gray-800 sm:gap-3 sm:px-4 sm:py-3"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-3 p-4">
          <Skeleton className="ms-auto h-12 w-[55%] rounded-2xl" />
          <Skeleton className="h-16 w-[65%] rounded-2xl" />
          <Skeleton className="ms-auto h-10 w-[40%] rounded-2xl" />
          <Skeleton className="h-14 w-[70%] rounded-2xl" />
        </div>
        <div className="border-t border-gray-100 p-3 dark:border-gray-800">
          <Skeleton className="h-11 w-full rounded-3xl" />
        </div>
      </div>
    );
  }
  if (chatQuery.isError) {
    return (
      <QueryError
        error={chatQuery.error}
        onRetry={() => void chatQuery.refetch()}
      />
    );
  }
  if (!chatQuery.data) return null;

  const chat = chatQuery.data;
  const nombre = etiquetaConversacion(chat);
  const subtitulo = subtituloConversacion(chat);

  async function elegirArchivo(file: File | undefined) {
    if (!file) return;
    const seleccion = ++seleccionArchivoRef.current;
    setValidandoArchivo(true);
    setArchivo(null);
    setErrorArchivo(null);
    const error = await validarArchivo(file).catch(
      () => "No se pudo leer el archivo. Vuelve a seleccionarlo.",
    );
    if (seleccion !== seleccionArchivoRef.current) return;
    setValidandoArchivo(false);
    setErrorArchivo(error);
    setArchivo(error ? null : file);
  }

  return (
    <ChatMediaLightboxProvider conversacionId={id} mensajes={chat.mensajes}>
      <div
        data-tour="chat-detail"
        className="@container relative flex h-full min-h-0 w-full max-w-full overflow-x-hidden"
      >
        <div className="@container flex min-h-0 min-w-0 max-w-full flex-1 flex-col overflow-x-hidden">
          <div className="flex shrink-0 items-center gap-2 border-b border-gray-100 bg-white px-2 py-2.5 dark:border-gray-800 dark:bg-gray-900 sm:gap-3 sm:px-4 sm:py-3">
            <TableAction
              href="/chats"
              icon="mdi:arrow-left"
              label="Volver a chats"
              className="size-10 md:hidden"
            />
            <Avatar name={nombre} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                  {nombre}
                </p>
                <RenombrarInline
                  nombreActual={
                    chat.nombreContacto?.trim() ||
                    chat.lead?.nombre?.trim() ||
                    nombre
                  }
                  titulo="Renombrar chat"
                  ariaLabel="Renombrar chat"
                  onGuardar={async (nuevoNombre) => {
                    await renombrarChatAction(id, nuevoNombre);
                    await Promise.all([
                      queryClient.invalidateQueries({
                        queryKey: queryKeys.whatsappChat(id),
                      }),
                      queryClient.invalidateQueries({
                        queryKey: queryKeys.whatsappChats,
                      }),
                      ...(chat.lead?.id
                        ? [
                            queryClient.invalidateQueries({
                              queryKey: queryKeys.lead(chat.lead.id),
                            }),
                            queryClient.invalidateQueries({
                              queryKey: queryKeys.leadsAll,
                            }),
                          ]
                        : []),
                    ]);
                  }}
                />
                {chat.lead?.origen ? (
                  <OrigenLeadBadge
                    origen={chat.lead.origen}
                    soloIcono
                    className="shrink-0"
                  />
                ) : null}
              </div>
              {chat.bloqueado ? (
                <p className="truncate text-xs text-red-500">
                  {subtitulo ? `${subtitulo} · ` : ""}Bloqueado
                </p>
              ) : chat.lead ? (
                <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <span className="truncate">
                    {subtitulo ?? "WhatsApp"}
                    {chat.lead.asignado
                      ? ` · ${chat.lead.asignado.nombre}`
                      : " · Sin asignar"}
                  </span>
                  <AsignadoInactivoAviso asignado={chat.lead.asignado} />
                </p>
              ) : (
                <p className="truncate text-xs text-amber-500">
                  {subtitulo ? `${subtitulo} · ` : ""}Sin lead vinculado
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <ChatControlPanel
                key={id}
                id={id}
                chat={chat}
                usuarioId={usuarioId}
                query={controlQuery}
                cerrarOpciones={() => setMenuAccionesAbierto(false)}
                renderOpciones={(accionesAtencion) => (
                  <div className="relative order-last">
                    <DropdownMenu
                      open={menuAccionesAbierto}
                      onOpenChange={setMenuAccionesAbierto}
                    >
                      <DropdownMenuTrigger
                        render={
                          <TableAction
                            icon="mdi:dots-vertical"
                            label="Más acciones"
                            className="size-10"
                          />
                        }
                      />
                      <DropdownMenuContent
                        align="end"
                        className="max-h-[70vh] w-64 overflow-y-auto"
                      >
                        {accionesAtencion}
                        {inmueblesHabilitado &&
                        chat.lead &&
                        !chat.lead.asignadoUsuarioId ? (
                          <DropdownMenuItem
                            onClick={() => setConfirmacionChat("tomar")}
                          >
                            <Icon
                              name="mdi:hand-front-left-outline"
                              size={20}
                            />
                            Tomar lead
                          </DropdownMenuItem>
                        ) : null}
                        {inmueblesHabilitado && !chat.lead ? (
                          <DropdownMenuItem
                            onClick={() => setModalCrearLeadAbierto(true)}
                          >
                            <Icon name="mdi:account-plus-outline" size={20} />
                            Crear lead
                          </DropdownMenuItem>
                        ) : null}
                        {inmueblesHabilitado && chat.lead ? (
                          <DropdownMenuItem
                            onClick={() => setModalInmuebleAbierto(true)}
                          >
                            <Icon
                              name={
                                chat.lead.inmuebleInteres
                                  ? "mdi:home-outline"
                                  : "mdi:home-plus-outline"
                              }
                              size={20}
                            />
                            {chat.lead.inmuebleInteres
                              ? "Cambiar inmueble"
                              : "Asignar inmueble"}
                          </DropdownMenuItem>
                        ) : null}
                        {inmueblesHabilitado && chat.lead && usuarioId ? (
                          <DropdownMenuItem
                            onClick={() => setModalActividadAbierto(true)}
                          >
                            <Icon name="mdi:calendar-plus" size={20} />
                            Registrar actividad
                          </DropdownMenuItem>
                        ) : null}
                        {usaLlamadas && (
                          <ChatCallControls
                            puedeSolicitar={!envioBloqueadoPorControl}
                            beforeSolicitar={asegurarEnvioControl}
                            conversacionId={id}
                            nombreContacto={nombre}
                            waId={chat.waId}
                            leadId={chat.lead?.id}
                            variant="menu"
                            onMenuClose={() => setMenuAccionesAbierto(false)}
                          />
                        )}
                        <DropdownMenuItem
                          onClick={() => setBusquedaAbierta(true)}
                        >
                          <Icon name="mdi:magnify" size={20} />
                          Buscar mensajes
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            setConfirmacionChat(
                              chat.bloqueado ? "desbloquear" : "bloquear",
                            )
                          }
                        >
                          <Icon
                            name={
                              chat.bloqueado
                                ? "mdi:lock-open-outline"
                                : "mdi:block-helper"
                            }
                            size={20}
                          />
                          {chat.bloqueado ? "Desbloquear" : "Bloquear"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              />
              {inmueblesHabilitado &&
              chat.lead &&
              !chat.lead.asignadoUsuarioId ? (
                <TableAction
                  icon="mdi:hand-front-left-outline"
                  label="Tomar lead"
                  loading={tomarLead.isPending}
                  onClick={() => setConfirmacionChat("tomar")}
                  className="hidden size-10 @xl:inline-flex text-brand-500 dark:text-brand-400"
                />
              ) : null}

              {inmueblesHabilitado && !chat.lead ? (
                <TableAction
                  icon="mdi:account-plus-outline"
                  label="Crear lead"
                  onClick={() => setModalCrearLeadAbierto(true)}
                  className="hidden size-10 @xl:inline-flex"
                />
              ) : null}

              {inmueblesHabilitado && chat.lead ? (
                <ChatLeadInmuebleChip
                  leadId={chat.lead.id}
                  conversacionId={id}
                  inmuebleInteres={chat.lead.inmuebleInteres}
                  open={modalInmuebleAbierto}
                  onOpenChange={setModalInmuebleAbierto}
                  triggerClassName="hidden size-10 @xl:inline-flex"
                />
              ) : null}

              {inmueblesHabilitado && chat.lead && usuarioId ? (
                <TableAction
                  icon="mdi:calendar-plus"
                  label="Registrar actividad"
                  onClick={() => setModalActividadAbierto(true)}
                  className="hidden size-10 @xl:inline-flex"
                />
              ) : null}

              {usaLlamadas && (
                <ChatCallControls
                  puedeSolicitar={!envioBloqueadoPorControl}
                  beforeSolicitar={asegurarEnvioControl}
                  conversacionId={id}
                  nombreContacto={nombre}
                  waId={chat.waId}
                  leadId={chat.lead?.id}
                />
              )}

              <TableAction
                icon="mdi:magnify"
                label="Buscar mensajes"
                onClick={() => setBusquedaAbierta(true)}
                className={cn(
                  "hidden size-10 @xl:inline-flex",
                  busquedaAbierta &&
                    "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
                )}
              />

              <TableAction
                icon={
                  chat.bloqueado ? "mdi:lock-open-outline" : "mdi:block-helper"
                }
                label={
                  chat.bloqueado ? "Desbloquear contacto" : "Bloquear contacto"
                }
                loading={bloquear.isPending}
                onClick={() =>
                  setConfirmacionChat(
                    chat.bloqueado ? "desbloquear" : "bloquear",
                  )
                }
                className="hidden size-10 @xl:inline-flex"
              />
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            {sincronizandoMensajes ? (
              <div
                className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center gap-2 bg-white/80 py-1.5 text-xs text-gray-600 backdrop-blur-sm dark:bg-gray-900/80 dark:text-gray-300"
                role="status"
                aria-live="polite"
              >
                <Icon
                  name="mdi:loading"
                  size={14}
                  className="animate-spin text-brand-500"
                />
                Actualizando mensajes…
              </div>
            ) : null}
            <div
              ref={listaRef}
              onScroll={actualizarPegarAlFondo}
              className="thin-scrollbar h-full overflow-y-auto overflow-x-hidden overscroll-contain px-2 py-3 [-webkit-overflow-scrolling:touch] sm:px-5 sm:py-4"
            >
              <div
                ref={contenidoListaRef}
                className="w-full min-w-0 max-w-full space-y-3"
              >
                {chat.hayMensajesAnteriores && (
                  <div className="text-center">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={anteriores.isPending}
                      onClick={() => anteriores.mutate()}
                    >
                      Cargar mensajes anteriores
                    </Button>
                    {anteriores.isError && (
                      <p role="alert" className="mt-2 text-xs text-red-600">
                        {anteriores.error.message}
                      </p>
                    )}
                  </div>
                )}
                {usaLlamadas && <ChatLlamadasStrip conversacionId={id} />}
                {chat.mensajes.length === 0 ? (
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                    Todavía no hay mensajes en esta conversación.
                  </p>
                ) : (
                  agruparPorDia(chat.mensajes).map((grupo) => (
                    <section
                      key={grupo.clave}
                      aria-label={grupo.etiqueta}
                      className="space-y-3"
                    >
                      <SeparadorDia etiqueta={grupo.etiqueta} />
                      {grupo.mensajes.map((mensaje) => (
                        <Burbuja
                          key={mensaje.id}
                          mensaje={mensaje}
                          conversacionId={id}
                          puedeEnviar={!envioBloqueadoPorControl}
                          beforeEnviar={asegurarEnvioControl}
                          nombreContacto={nombre}
                          animarEntrada={idsAnimarEntrada.has(mensaje.id)}
                          resaltado={mensajeResaltadoId === mensaje.id}
                          modoSeleccion={modoSeleccionReenvio}
                          seleccionado={idsReenvio.includes(mensaje.id)}
                          onToggleSeleccion={() =>
                            toggleSeleccionReenvio(mensaje.id)
                          }
                          onResponder={setRespondiendoA}
                          onReenviar={(m) => {
                            abrirModalReenvio([m.id]);
                          }}
                          onSeleccionarParaReenvio={(m) => {
                            setModoSeleccionReenvio(true);
                            setIdsReenvio([m.id]);
                          }}
                          onEliminar={(m) => setMensajeAEliminar(m.id)}
                        />
                      ))}
                    </section>
                  ))
                )}
              </div>
            </div>

            {mostrarIrAlFondo ? (
              <button
                type="button"
                onClick={() => scrollListaAlFondo(true)}
                className="absolute bottom-3 inset-e-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-md transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                aria-label="Ir al último mensaje"
                title="Ir al último mensaje"
              >
                <Icon name="mdi:chevron-down" size={22} className="block" />
              </button>
            ) : null}
          </div>

          {modoSeleccionReenvio && (
            // Como WhatsApp: mientras se eligen mensajes, una barra de una
            // línea reemplaza al compositor (que se oculta sin desmontarse
            // para no perder el borrador). Va fuera del fieldset: cancelar o
            // reenviar a otros chats no depende del control de este chat.
            <div
              role="toolbar"
              aria-label="Mensajes seleccionados"
              className="flex min-w-0 shrink-0 items-center gap-2 border-t border-gray-100 bg-white px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900 sm:px-4"
            >
              <TableAction
                icon="mdi:close"
                label="Cancelar selección"
                onClick={salirModoSeleccionReenvio}
              />
              <p className="min-w-0 flex-1 truncate text-sm text-gray-700 dark:text-gray-200">
                <span className="font-medium tabular-nums">
                  {idsReenvio.length}
                </span>{" "}
                seleccionado{idsReenvio.length === 1 ? "" : "s"}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {" "}
                  · máx. {MAX_MENSAJES_REENVIAR}
                </span>
              </p>
              <TableAction
                icon="mdi:share"
                label="Reenviar"
                disabled={idsReenvio.length === 0}
                onClick={() => abrirModalReenvio()}
              />
            </div>
          )}
          <fieldset
            disabled={envioBloqueadoPorControl}
            aria-label="Enviar mensajes"
            hidden={modoSeleccionReenvio}
            className="min-w-0 shrink-0 border-t border-gray-100 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900 sm:p-4"
          >
            {chat.bloqueado ? (
              <p className="flex items-center gap-1.5 text-sm text-red-500">
                <Icon name="mdi:block-helper" size={16} />
                Contacto bloqueado — desbloquéalo para volver a escribir.
              </p>
            ) : dentroDeVentana ? (
              <form
                ref={formRef}
                onSubmit={(event) => {
                  if (envioBloqueadoPorControl || validandoArchivo) {
                    event.preventDefault();
                    return;
                  }
                  event.preventDefault();
                  if (archivo) {
                    const file = archivo;
                    const caption = texto;
                    const cita = respondiendoA;
                    const snapshot = {
                      texto: caption,
                      respondiendoA: cita,
                      archivo: file,
                    };
                    setArchivo(null);
                    limpiarComposerTexto();
                    if (inputArchivoRef.current)
                      inputArchivoRef.current.value = "";
                    enviarArchivo.mutate(
                      {
                        archivo: file,
                        caption: caption.trim() || undefined,
                        respondeAMensajeId: cita?.id,
                      },
                      {
                        onSuccess: alEnviarConFeedback(),
                        onError: () => {
                          setArchivo(snapshot.archivo);
                          restaurarComposerTexto(snapshot);
                        },
                      },
                    );
                  } else if (texto.trim()) {
                    const draft = texto.trim();
                    const cita = respondiendoA;
                    const snapshot = { texto, respondiendoA: cita };
                    const optimista = mensajeTextoOptimista(draft, cita);
                    limpiarComposerTexto();
                    appendMensajeOptimista(optimista);
                    mensajesVistosRef.current.add(optimista.id);
                    enviar.mutate(
                      { texto: draft, respondeAMensajeId: cita?.id },
                      {
                        onSuccess: alEnviarConFeedback(),
                        onError: () => {
                          restaurarComposerTexto(snapshot);
                          queryClient.setQueryData<ConversacionDetalle>(
                            queryKeys.whatsappChat(id),
                            (prev) => {
                              if (!prev) return prev;
                              return {
                                ...prev,
                                mensajes: prev.mensajes.filter(
                                  (m) => m.id !== optimista.id,
                                ),
                              };
                            },
                          );
                        },
                      },
                    );
                  }
                }}
                className="space-y-2"
              >
                {respondiendoA && (
                  <div className="flex items-center gap-2 rounded-lg border-s-4 border-brand-500 bg-gray-50 px-3 py-2 dark:bg-white/3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-brand-500">
                        {respondiendoA.direccion === "saliente" ? "Tú" : nombre}
                      </p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {resumenCitado(respondiendoA)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRespondiendoA(null)}
                      aria-label="Cancelar respuesta"
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-200"
                    >
                      <Icon name="mdi:close" size={16} />
                    </button>
                  </div>
                )}
                {archivo && (
                  <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-white/3 dark:text-gray-300">
                    <Icon
                      name={
                        archivo.type.startsWith("image/")
                          ? "mdi:image-outline"
                          : archivo.type.startsWith("video/")
                            ? "mdi:video-outline"
                            : archivo.type.startsWith("audio/")
                              ? "mdi:music-note-outline"
                              : "mdi:file-document-outline"
                      }
                      size={18}
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {archivo.name}
                    </span>
                    <span className="shrink-0 opacity-70">
                      {formatearTamano(archivo.size)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setArchivo(null);
                        if (inputArchivoRef.current)
                          inputArchivoRef.current.value = "";
                      }}
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-200"
                      aria-label="Quitar archivo"
                    >
                      <Icon name="mdi:close" size={16} />
                    </button>
                  </div>
                )}
                <div
                  role="status"
                  className="text-xs text-red-500 empty:sr-only"
                >
                  {errorArchivo}
                </div>
                <div
                  role="status"
                  className="text-xs text-gray-500 empty:sr-only"
                >
                  {(enviarArchivo.isPending || enviarMediaDirecto.isPending) &&
                  archivo
                    ? "Procesando y enviando archivo. Las imágenes y videos se comprimen automáticamente…"
                    : archivo &&
                        /^(image\/(jpeg|png)|video\/)/.test(archivo.type)
                      ? "Se comprimirá automáticamente al enviar para reducir su peso."
                      : null}
                </div>
                {grabandoVoz ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={cancelarGrabacionVoz}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                      aria-label="Cancelar nota de voz"
                    >
                      <Icon name="mdi:trash-can-outline" size={22} />
                    </button>
                    <div className="flex min-h-11 flex-1 items-center gap-2 rounded-3xl border border-red-200 bg-red-50/60 px-4 dark:border-red-500/30 dark:bg-red-500/10">
                      <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500" />
                      <span className="text-sm font-medium tabular-nums text-red-600 dark:text-red-400">
                        {String(Math.floor(segundosVoz / 60)).padStart(2, "0")}:
                        {String(segundosVoz % 60).padStart(2, "0")}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        Grabando…
                      </span>
                    </div>
                    <motion.button
                      type="button"
                      onClick={() => void enviarGrabacionVoz()}
                      disabled={enviarMediaDirecto.isPending}
                      aria-label="Enviar nota de voz"
                      whileTap={{ scale: 0.88 }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300"
                    >
                      {enviarMediaDirecto.isPending ? (
                        <Spinner size={18} />
                      ) : (
                        <Icon
                          name="mdi:send"
                          size={19}
                          className="translate-x-px"
                        />
                      )}
                    </motion.button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={inputArchivoRef}
                      type="file"
                      className="hidden"
                      accept="image/jpeg,image/png,video/mp4,video/3gpp,video/quicktime,video/webm,video/x-msvideo,.mov,.webm,.avi,audio/aac,audio/mp4,audio/mpeg,audio/amr,audio/ogg,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        void elegirArchivo(file);
                      }}
                    />
                    <input
                      ref={inputStickerRef}
                      type="file"
                      className="hidden"
                      accept="image/webp,.webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (inputStickerRef.current)
                          inputStickerRef.current.value = "";
                        void elegirArchivo(file);
                      }}
                    />
                    <div className="relative shrink-0 self-center">
                      <MenuAdjuntar
                        onAbrir={() => setPickerEmojiAbierto(false)}
                        onArchivo={() => inputArchivoRef.current?.click()}
                        onUbicacion={() => setModalUbicacionAbierto(true)}
                        onContacto={() => setModalContactoAbierto(true)}
                        onInteractivo={() => setModalInteractivoAbierto(true)}
                      />
                    </div>
                    <div className="flex min-h-11 flex-1 items-center gap-0.5 rounded-3xl border border-gray-200 bg-white py-0.5 ps-0.5 pe-1.5 dark:border-gray-700 dark:bg-gray-900">
                      <div className="relative shrink-0 self-center">
                        <button
                          ref={botonEmojiRef}
                          type="button"
                          onClick={() => {
                            setPickerEmojiAbierto((v) => !v);
                          }}
                          className={`flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-white/5 ${
                            pickerEmojiAbierto
                              ? "text-brand-500"
                              : "text-gray-500 dark:text-gray-400"
                          }`}
                          aria-label="Emojis, GIFs y stickers"
                          aria-expanded={pickerEmojiAbierto}
                        >
                          <Icon name="mdi:emoticon-outline" size={22} />
                        </button>
                        <SelectorComposerMedia
                          abierto={pickerEmojiAbierto}
                          anchorRef={botonEmojiRef}
                          onEmoji={insertarEmojiEnTexto}
                          onGif={(gif) => {
                            void enviarGifElegido(gif);
                          }}
                          onSticker={(sticker) => {
                            void enviarStickerPack(sticker);
                          }}
                          onSubirSticker={() =>
                            inputStickerRef.current?.click()
                          }
                          onCerrar={() => setPickerEmojiAbierto(false)}
                        />
                      </div>
                      <textarea
                        ref={textareaRef}
                        value={texto}
                        onFocus={() => desbloquearAudioChat()}
                        onChange={(event) =>
                          actualizarTexto(event.target.value)
                        }
                        onInput={(event) =>
                          actualizarTexto(
                            (event.target as HTMLTextAreaElement).value,
                          )
                        }
                        onBlur={() => {
                          if (!(
                            textareaRef.current?.value.trim() ?? texto.trim()
                          )) {
                            clearBorrador(id);
                          }
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            formRef.current?.requestSubmit();
                          }
                        }}
                        placeholder={
                          archivo
                            ? "Agrega un texto (opcional)…"
                            : "Escribe un mensaje…"
                        }
                        rows={1}
                        enterKeyHint="send"
                        className="thin-scrollbar max-h-32 min-h-10 flex-1 resize-none self-center border-0 bg-transparent px-1.5 py-2 text-base focus:ring-0 leading-5 text-gray-800 outline-none sm:text-sm dark:text-white/90"
                      />
                    </div>
                    {!archivo &&
                    !texto.trim() &&
                    !enviar.isPending &&
                    !enviarArchivo.isPending ? (
                      <motion.button
                        type="button"
                        onClick={() => void iniciarGrabacionVoz()}
                        disabled={enviarMediaDirecto.isPending}
                        aria-label="Grabar nota de voz"
                        whileTap={{ scale: 0.88 }}
                        className="flex h-11 w-11 shrink-0 self-center items-center justify-center rounded-full bg-brand-500 text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300 dark:disabled:bg-brand-500/40"
                      >
                        <Icon name="mdi:microphone" size={22} />
                      </motion.button>
                    ) : (
                      <motion.button
                        type="submit"
                        disabled={
                          (!archivo &&
                            !texto.trim() &&
                            !enviar.isPending &&
                            !enviarArchivo.isPending) ||
                          enviar.isPending ||
                          enviarArchivo.isPending ||
                          enviarMediaDirecto.isPending ||
                          validandoArchivo
                        }
                        aria-label="Enviar mensaje"
                        whileTap={{ scale: 0.88 }}
                        animate={
                          pulsarEnviar ? { scale: [1, 0.84, 1] } : { scale: 1 }
                        }
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="flex h-11 w-11 shrink-0 self-center items-center justify-center rounded-full bg-brand-500 text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-brand-300 dark:disabled:bg-brand-500/40"
                      >
                        {enviar.isPending ||
                        enviarArchivo.isPending ||
                        enviarMediaDirecto.isPending ? (
                          <Spinner size={18} />
                        ) : (
                          <Icon
                            name="mdi:send"
                            size={19}
                            className="translate-x-px"
                          />
                        )}
                      </motion.button>
                    )}
                  </div>
                )}
              </form>
            ) : (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs text-amber-500">
                  <Icon
                    name="mdi:clock-alert-outline"
                    size={14}
                    className="shrink-0"
                  />
                  <span>
                    Pasaron 24h desde el último mensaje del contacto — hace
                    falta una plantilla aprobada.
                  </span>
                  <HelpTooltip
                    content="Si el contacto respondió en la app WhatsApp Business y acá no aparece, Meta no sincronizó ese mensaje al CRM (coexistencia). Pedile que escriba de nuevo: cuando llegue al CRM se reabre la ventana de 24h."
                    label="Ayuda sobre la ventana de 24h"
                    placement="top"
                    align="end"
                    iconSize={14}
                    className="shrink-0 text-amber-500"
                  />
                </p>
                <label htmlFor="chat-plantilla" className="sr-only">
                  Plantilla de WhatsApp
                </label>
                <Select
                  id="chat-plantilla"
                  compact
                  options={(templatesQuery.data ?? []).map((t) => ({
                    value: `${t.nombre}:${t.idioma}`,
                    label: `${t.nombre} (${t.idioma})`,
                  }))}
                  placeholder={
                    templatesQuery.isLoading
                      ? "Cargando plantillas…"
                      : "Elige una plantilla aprobada"
                  }
                  value={seleccionPlantilla?.clave ?? ""}
                  disabled={enviar.isPending}
                  onChange={(valor) => {
                    setSeleccionPlantilla(
                      valor
                        ? { clave: valor, seleccionadaEn: Date.now() }
                        : null,
                    );
                    setValoresVariables({});
                  }}
                />
                {variables.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {variables.map((nombre, indice) => {
                      const inputId = `chat-plantilla-variable-${indice}`;
                      const valor = valorVariable(nombre);
                      const sugerencia = Object.hasOwn(
                        sugerenciasPlantilla,
                        nombre,
                      )
                        ? sugerenciasPlantilla[nombre]?.trim()
                        : undefined;
                      return (
                        <div key={nombre} className="min-w-0 space-y-1">
                          <Label htmlFor={inputId} className="mb-1 text-xs">
                            {etiquetaVariablePlantilla(nombre)}
                          </Label>
                          <Input
                            id={inputId}
                            compact
                            value={valor}
                            required
                            disabled={enviar.isPending}
                            onChange={(e) => {
                              const valor = e.target.value;
                              setValoresVariables((prev) => ({
                                ...prev,
                                [nombre]: valor,
                              }));
                            }}
                          />
                          {sugerencia && !valor.trim() && (
                            <button
                              type="button"
                              disabled={enviar.isPending}
                              className="block max-w-full break-words text-start text-xs text-brand-700 underline underline-offset-2 dark:text-brand-300"
                              onClick={() =>
                                setValoresVariables((prev) => ({
                                  ...prev,
                                  [nombre]: sugerencia,
                                }))
                              }
                            >
                              {nombre === "direccion"
                                ? `Usar dirección del inmueble (${sugerencia})`
                                : `Usar ${sugerencia}`}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                {plantilla && (
                  <>
                    {vistaPreviaPlantilla && (
                      <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700 dark:bg-white/3 dark:text-gray-300">
                        <p className="mb-1 font-semibold">Vista previa</p>
                        <p className="whitespace-pre-wrap break-words">
                          {vistaPreviaPlantilla}
                        </p>
                      </div>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      loading={enviar.isPending}
                      disabled={!parametrosCompletos}
                      onClick={() => {
                        if (!plantilla) return;
                        enviar.mutate(
                          {
                            plantillaNombre: plantilla.nombre,
                            plantillaIdioma: plantilla.idioma,
                            plantillaFormatoParametros:
                              plantilla.formatoParametros,
                            parametros: variables.length
                              ? variables.map((nombre) => ({
                                  nombre,
                                  valor: valorVariable(nombre).trim(),
                                }))
                              : undefined,
                          },
                          {
                            onSuccess: alEnviarConFeedback(() => {
                              setSeleccionPlantilla(null);
                              setValoresVariables({});
                            }),
                          },
                        );
                      }}
                    >
                      Enviar plantilla
                    </Button>
                  </>
                )}
                {templatesQuery.data?.length === 0 && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    No hay plantillas aprobadas — créalas en Meta Business Suite
                    primero.
                  </p>
                )}
              </div>
            )}
          </fieldset>

          <Modal
            open={modalUbicacionAbierto}
            onClose={cerrarModalUbicacion}
            header={<ModalHeading title="Enviar ubicación" />}
            footer={
              <ModalFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={cerrarModalUbicacion}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  loading={enviarUbicacion.isPending}
                  disabled={!ubicLat.trim() || !ubicLng.trim()}
                  onClick={() =>
                    enviarUbicacion.mutate(undefined, {
                      onSuccess: alEnviarConFeedback(() => {
                        cerrarModalUbicacion();
                        setRespondiendoA(null);
                      }),
                    })
                  }
                >
                  Enviar
                </Button>
              </ModalFooter>
            }
          >
            <div className="space-y-3 px-6 py-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={obteniendoUbicacion}
                startIcon={<Icon name="mdi:crosshairs-gps" size={16} />}
                onClick={usarUbicacionActual}
              >
                Usar mi ubicación actual
              </Button>
              {ubicGeoError && (
                <p className="text-xs text-red-500">{ubicGeoError}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Latitud"
                  value={ubicLat}
                  onChange={(e) => setUbicLat(e.target.value)}
                />
                <Input
                  placeholder="Longitud"
                  value={ubicLng}
                  onChange={(e) => setUbicLng(e.target.value)}
                />
              </div>
              <Input
                placeholder="Nombre del lugar (opcional)"
                value={ubicNombre}
                onChange={(e) => setUbicNombre(e.target.value)}
              />
              <Input
                placeholder="Dirección (opcional)"
                value={ubicDireccion}
                onChange={(e) => setUbicDireccion(e.target.value)}
              />
            </div>
          </Modal>

          <Modal
            open={modalContactoAbierto}
            onClose={cerrarModalContacto}
            header={<ModalHeading title="Enviar contacto" />}
            footer={
              <ModalFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={cerrarModalContacto}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  loading={enviarContacto.isPending}
                  disabled={!contactoNombre.trim() || !contactoTelefono.trim()}
                  onClick={() =>
                    enviarContacto.mutate(undefined, {
                      onSuccess: alEnviarConFeedback(() => {
                        cerrarModalContacto();
                        setRespondiendoA(null);
                      }),
                    })
                  }
                >
                  Enviar
                </Button>
              </ModalFooter>
            }
          >
            <div className="space-y-3 px-6 py-2">
              <Input
                placeholder="Nombre del contacto"
                value={contactoNombre}
                onChange={(e) => setContactoNombre(e.target.value)}
              />
              <Input
                placeholder="Teléfono (ej. +51987654321)"
                value={contactoTelefono}
                onChange={(e) => setContactoTelefono(e.target.value)}
              />
              <Input
                placeholder="Empresa (opcional)"
                value={contactoOrganizacion}
                onChange={(e) => setContactoOrganizacion(e.target.value)}
              />
            </div>
          </Modal>

          <Modal
            open={modalInteractivoAbierto}
            onClose={cerrarModalInteractivo}
            header={<ModalHeading title="Enviar mensaje interactivo" />}
            footer={
              <ModalFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={cerrarModalInteractivo}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  loading={enviarInteractivo.isPending}
                  disabled={!interactivoValido}
                  onClick={() =>
                    enviarInteractivo.mutate(undefined, {
                      onSuccess: alEnviarConFeedback(() => {
                        cerrarModalInteractivo();
                        setRespondiendoA(null);
                      }),
                    })
                  }
                >
                  Enviar
                </Button>
              </ModalFooter>
            }
          >
            <div className="space-y-3 px-6 py-2">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {(
                  [
                    {
                      valor: "button",
                      icon: "mdi:gesture-tap-button",
                      label: "Botones",
                    },
                    {
                      valor: "list",
                      icon: "mdi:format-list-bulleted",
                      label: "Lista",
                    },
                    {
                      valor: "cta_url",
                      icon: "mdi:link-variant",
                      label: "Link",
                    },
                    {
                      valor: "location_request",
                      icon: "mdi:map-marker-radius-outline",
                      label: "Ubicación",
                    },
                  ] as const
                ).map((op) => (
                  <OptionTile
                    selected={interSubtipo === op.valor}
                    key={op.valor}
                    onClick={() => setInterSubtipo(op.valor)}
                    className="flex flex-col items-center gap-1 p-2 text-xs"
                  >
                    <Icon name={op.icon} size={18} />
                    {op.label}
                  </OptionTile>
                ))}
              </div>

              <TextArea
                value={interCuerpo}
                onChange={(e) => setInterCuerpo(e.target.value)}
                aria-label="Texto del mensaje"
                placeholder="Texto del mensaje"
                rows={3}
                maxLength={1024}
              />

              {interSubtipo !== "location_request" && (
                <Input
                  placeholder="Pie de página (opcional)"
                  value={interPie}
                  onChange={(e) => setInterPie(e.target.value)}
                />
              )}

              {interSubtipo === "button" && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Botones (hasta 3)
                  </p>
                  {interBotones.map((titulo, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <Input
                          placeholder={`Botón ${i + 1}`}
                          value={titulo}
                          onChange={(e) =>
                            setInterBotones((prev) =>
                              prev.map((t, j) =>
                                j === i ? e.target.value : t,
                              ),
                            )
                          }
                        />
                      </div>
                      {interBotones.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setInterBotones((prev) =>
                              prev.filter((_, j) => j !== i),
                            )
                          }
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-200"
                          aria-label="Quitar botón"
                        >
                          <Icon name="mdi:close" size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  {interBotones.length < 3 && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setInterBotones((prev) => [...prev, ""])}
                      startIcon={<Icon name="mdi:plus" size={16} />}
                    >
                      Agregar botón
                    </Button>
                  )}
                </div>
              )}

              {interSubtipo === "list" && (
                <div className="space-y-2">
                  <Input
                    placeholder="Texto del botón que abre la lista (ej. Ver opciones)"
                    value={interBotonLista}
                    onChange={(e) => setInterBotonLista(e.target.value)}
                  />
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Opciones (hasta 10)
                  </p>
                  {interFilas.map((fila, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="flex-1 space-y-1.5">
                        <Input
                          placeholder={`Opción ${i + 1}`}
                          value={fila.titulo}
                          onChange={(e) =>
                            setInterFilas((prev) =>
                              prev.map((f, j) =>
                                j === i ? { ...f, titulo: e.target.value } : f,
                              ),
                            )
                          }
                        />
                        <Input
                          placeholder="Descripción (opcional)"
                          value={fila.descripcion}
                          onChange={(e) =>
                            setInterFilas((prev) =>
                              prev.map((f, j) =>
                                j === i
                                  ? { ...f, descripcion: e.target.value }
                                  : f,
                              ),
                            )
                          }
                        />
                      </div>
                      {interFilas.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setInterFilas((prev) =>
                              prev.filter((_, j) => j !== i),
                            )
                          }
                          className="mt-1.5 flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-200"
                          aria-label="Quitar opción"
                        >
                          <Icon name="mdi:close" size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  {interFilas.length < 10 && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() =>
                        setInterFilas((prev) => [
                          ...prev,
                          { titulo: "", descripcion: "" },
                        ])
                      }
                      startIcon={<Icon name="mdi:plus" size={16} />}
                    >
                      Agregar opción
                    </Button>
                  )}
                </div>
              )}

              {interSubtipo === "cta_url" && (
                <div className="space-y-2">
                  <Input
                    placeholder="Texto del botón (ej. Ver catálogo)"
                    value={interTextoBoton}
                    onChange={(e) => setInterTextoBoton(e.target.value)}
                  />
                  <Input
                    placeholder="https://…"
                    value={interUrl}
                    onChange={(e) => setInterUrl(e.target.value)}
                  />
                </div>
              )}

              {interSubtipo === "location_request" && (
                <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                  <Icon name="mdi:information-outline" size={14} />
                  Le aparece un botón &quot;Enviar ubicación&quot; que abre el
                  selector de mapa del contacto.
                </p>
              )}
            </div>
          </Modal>

          <Modal
            open={modalReenvioAbierto}
            onClose={cerrarModalReenvio}
            header={
              <ModalHeading
                title={
                  <>
                    Reenviar {idsReenvio.length} mensaje
                    {idsReenvio.length === 1 ? "" : "s"}
                  </>
                }
                description={
                  <>
                    Elige hasta {MAX_DESTINOS_REENVIAR} chats dentro de la
                    ventana de 24h
                    {destinoReenvioIds.length > 0
                      ? ` · ${destinoReenvioIds.length} seleccionado${destinoReenvioIds.length === 1 ? "" : "s"}`
                      : ""}
                    .
                  </>
                }
              />
            }
            footer={
              <ModalFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={cerrarModalReenvio}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  loading={reenviar.isPending}
                  disabled={
                    destinoReenvioIds.length === 0 || idsReenvio.length === 0
                  }
                  onClick={() =>
                    reenviar.mutate(undefined, {
                      onSuccess: (resultado) => {
                        if (resultado) {
                          const chatsOk = destinoReenvioIds.length;
                          if (resultado.fallidos.length > 0) {
                            toast.success(
                              `Reenviados ${resultado.enviados}; ${resultado.fallidos.length} fallaron`,
                            );
                          } else {
                            toast.success(
                              chatsOk > 1
                                ? `Mensajes reenviados a ${chatsOk} chats`
                                : "Mensajes reenviados",
                            );
                          }
                        }
                        cerrarModalReenvio();
                        salirModoSeleccionReenvio();
                      },
                    })
                  }
                >
                  Reenviar
                  {destinoReenvioIds.length > 0
                    ? ` (${destinoReenvioIds.length})`
                    : ""}
                </Button>
              </ModalFooter>
            }
          >
            <div className="flex max-h-[min(60vh,420px)] flex-col gap-3 px-6 py-2">
              <SearchInput
                compact
                placeholder="Buscar chat"
                aria-label="Buscar chat"
                value={busquedaDestinoReenvio}
                onChange={setBusquedaDestinoReenvio}
              />
              <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto rounded-lg border border-gray-200 p-1 dark:border-gray-700">
                {chatsQuery.isLoading ? (
                  <p className="px-2 py-3 text-xs text-gray-500">
                    Cargando chats…
                  </p>
                ) : destiniosReenvioLista.length === 0 ? (
                  <p className="px-2 py-3 text-xs text-gray-500">
                    No hay chats para mostrar con ese filtro.
                  </p>
                ) : (
                  forwardingPage.items.map(({ chat, enVentana, etiqueta }) => {
                    const checked = destinoReenvioIds.includes(chat.id);
                    const sinControl =
                      chat.modoAtencion === "TOMANDO_CONTROL" ||
                      (!gestionaTodos &&
                        ((!!chat.controlUsuarioId &&
                          chat.controlUsuarioId !== usuarioId) ||
                          (!!chat.lead?.asignadoUsuarioId &&
                            chat.lead.asignadoUsuarioId !== usuarioId)));
                    const disabled = !enVentana || chat.bloqueado || sinControl;
                    const llenos =
                      destinoReenvioIds.length >= MAX_DESTINOS_REENVIAR &&
                      !checked;
                    const telefono = chat.waId ? `+${chat.waId}` : null;
                    const detalle = sinControl
                      ? "Sin control de atención"
                      : !enVentana
                        ? "Fuera de la ventana de 24h"
                        : telefono !== etiqueta
                          ? telefono
                          : null;
                    return (
                      <label
                        key={chat.id}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-2 py-1.5",
                          disabled || llenos
                            ? "cursor-not-allowed opacity-55"
                            : "cursor-pointer hover:bg-gray-50 dark:hover:bg-white/4",
                          checked && "bg-brand-50 dark:bg-brand-500/10",
                        )}
                      >
                        <Avatar name={etiqueta} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm text-gray-800 dark:text-white/90">
                            {etiqueta}
                          </span>
                          {detalle ? (
                            <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                              {detalle}
                            </span>
                          ) : null}
                        </span>
                        {/* La fila es el <label>: toda ella marca la casilla. */}
                        <CasillaTemplate
                          id={`reenvio-dest-${chat.id}`}
                          checked={checked}
                          disabled={disabled || llenos}
                          onCheckedChange={() => {
                            if (!disabled) toggleDestinoReenvio(chat.id);
                          }}
                        />
                      </label>
                    );
                  })
                )}
              </div>
              <Pagination
                compact
                {...forwardingPage.pagination}
                itemLabel="chats"
              />
              {(chatsQuery.data ?? []).some(
                (c) =>
                  c.id !== id &&
                  !c.bloqueado &&
                  !estaDentroDeVentana(c.ventanaExpiraEn),
              ) ? (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Los chats fuera de la ventana de 24h no se pueden seleccionar
                  (solo plantilla).
                </p>
              ) : null}
            </div>
          </Modal>
        </div>
        <ChatBusquedaPanel
          open={busquedaAbierta}
          onClose={() => setBusquedaAbierta(false)}
          mensajes={chat.mensajes}
          nombreContacto={nombre}
          onIrAlMensaje={irAlMensaje}
        />
        <CrearLeadDesdeChatModal
          open={modalCrearLeadAbierto}
          onClose={() => setModalCrearLeadAbierto(false)}
          loading={crearLeadDesdeChat.isPending}
          defaults={{
            nombre:
              chat.nombreContacto?.trim() ||
              (chat.username
                ? chat.username.startsWith("@")
                  ? chat.username
                  : `@${chat.username}`
                : ""),
            telefono: chat.waId ? `+${chat.waId}` : "",
          }}
          onSubmit={(values) => {
            crearLeadDesdeChat.mutate(
              {
                nombre: values.nombre,
                telefono: values.telefono,
                ...(values.email ? { email: values.email } : {}),
                ...(values.tipoLead ? { tipoLead: values.tipoLead } : {}),
              },
              {
                onSuccess: () => setModalCrearLeadAbierto(false),
              },
            );
          }}
        />
        <ConfirmModal
          open={mensajeAEliminar !== null}
          title="¿Eliminar este mensaje del CRM?"
          description="Nota: Meta Cloud API no permite borrar el mensaje en el WhatsApp del contacto. Si lo borras desde la app Business del celular, sí se sincroniza aquí."
          confirmLabel="Eliminar"
          variant="danger"
          onClose={() => setMensajeAEliminar(null)}
          onConfirm={() => {
            if (mensajeAEliminar) eliminarMensaje.mutate(mensajeAEliminar);
            setMensajeAEliminar(null);
          }}
        />
        <ConfirmModal
          open={confirmacionChat === "tomar"}
          title="Tomar lead"
          description="¿Quieres asignarte este lead y encargarte del chat?"
          confirmLabel="Tomar"
          loading={tomarLead.isPending}
          onClose={() => setConfirmacionChat(null)}
          onConfirm={() => {
            tomarLead.mutate(undefined, {
              onSuccess: () => setConfirmacionChat(null),
            });
          }}
        />
        <ConfirmModal
          open={confirmacionChat === "bloquear"}
          title="Bloquear contacto"
          description="El contacto no podrá enviarte mensajes por WhatsApp hasta que lo desbloquees."
          confirmLabel="Bloquear"
          variant="danger"
          loading={bloquear.isPending}
          onClose={() => setConfirmacionChat(null)}
          onConfirm={() => {
            bloquear.mutate(true, {
              onSuccess: () => setConfirmacionChat(null),
            });
          }}
        />
        <ConfirmModal
          open={confirmacionChat === "desbloquear"}
          title="Desbloquear contacto"
          description="El contacto podrá volver a escribirte por WhatsApp."
          confirmLabel="Desbloquear"
          loading={bloquear.isPending}
          onClose={() => setConfirmacionChat(null)}
          onConfirm={() => {
            bloquear.mutate(false, {
              onSuccess: () => setConfirmacionChat(null),
            });
          }}
        />
        {chat.lead && usuarioId ? (
          <CrearActividadAgendaModal
            open={modalActividadAbierto}
            onClose={() => setModalActividadAbierto(false)}
            esAdmin={puede("leads.ver_todos")}
            usuarioId={usuarioId}
            loading={crearActividad.isPending}
            leadFijo={{
              id: chat.lead.id,
              nombre: chat.lead.nombre?.trim() || nombre,
              asignadoUsuarioId: chat.lead.asignadoUsuarioId,
            }}
            inmueblePrefill={
              chat.lead.inmuebleInteres
                ? {
                    id: chat.lead.inmuebleInteres.id,
                    etiqueta: `${chat.lead.inmuebleInteres.codigo} — ${chat.lead.inmuebleInteres.titulo}`,
                  }
                : null
            }
            onCrear={async (input) => {
              await crearActividad.mutateAsync(input);
              setModalActividadAbierto(false);
            }}
          />
        ) : null}
      </div>
    </ChatMediaLightboxProvider>
  );
}
