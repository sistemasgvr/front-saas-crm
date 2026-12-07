"use client";

import { useEffect, useState, type FocusEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/src/components/ui/Icon";

interface HelpTooltipProps {
  content: string;
  /** Texto accesible del botón (lectores de pantalla). */
  label?: string;
  className?: string;
  iconSize?: number;
  /** Lado preferido; si no entra en pantalla se usa el contrario. */
  placement?: "top" | "bottom";
  /** Alinea el globo al icono (centrado o al borde derecho). Siempre se ajusta al viewport. */
  align?: "center" | "end";
  iconName?: string;
  iconClassName?: string;
  triggerAsSpan?: boolean;
}

/** Separación con el icono y margen mínimo con el borde de la ventana. */
const GAP = 8;
const MARGEN = 8;

interface Anclaje {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/**
 * Icono de ayuda (?) con texto al pasar el puntero o al enfocar con teclado.
 * El globo se dibuja en `document.body` con posición fija: ningún contenedor
 * con overflow (modales, tarjetas, tablas) lo recorta, y se reacomoda para no
 * salirse de la ventana.
 */
export default function HelpTooltip({
  content,
  label = "Más información",
  className = "",
  iconSize = 16,
  placement = "top",
  align = "center",
  iconName = "mdi:help-circle-outline",
  iconClassName,
  triggerAsSpan = false,
}: HelpTooltipProps) {
  const Trigger = triggerAsSpan ? "span" : "button";
  const [anclaje, setAnclaje] = useState<Anclaje | null>(null);

  const abrir = (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAnclaje({ top: r.top, bottom: r.bottom, left: r.left, right: r.right });
  };
  const cerrar = () => setAnclaje(null);

  // Al hacer scroll o cambiar el tamaño, el icono se mueve: cerrar evita un globo flotando suelto.
  useEffect(() => {
    if (!anclaje) return;
    window.addEventListener("scroll", cerrar, true);
    window.addEventListener("resize", cerrar);
    return () => {
      window.removeEventListener("scroll", cerrar, true);
      window.removeEventListener("resize", cerrar);
    };
  }, [anclaje]);

  /** Mide el globo ya montado y lo ubica dentro del viewport. */
  const ubicar = (el: HTMLSpanElement | null) => {
    if (!el || !anclaje) return;
    const { width, height } = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const arriba = anclaje.top - GAP - height;
    const abajo = anclaje.bottom + GAP;
    const entraArriba = arriba >= MARGEN;
    const entraAbajo = abajo + height <= vh - MARGEN;
    const usarArriba = placement === "top" ? entraArriba || !entraAbajo : !entraAbajo && entraArriba;
    const top = usarArriba ? arriba : abajo;

    const centroIcono = (anclaje.left + anclaje.right) / 2;
    const leftDeseado = align === "end" ? anclaje.right - width : centroIcono - width / 2;
    const left = Math.min(Math.max(leftDeseado, MARGEN), Math.max(MARGEN, vw - MARGEN - width));
    // La flecha sigue apuntando al icono aunque el globo se haya corrido.
    const flechaX = Math.min(Math.max(centroIcono - left, 10), width - 10);

    el.style.top = `${top}px`;
    el.style.left = `${left}px`;
    el.style.visibility = "visible";
    el.style.opacity = "1";
    el.dataset.lado = usarArriba ? "top" : "bottom";
    const flecha = el.querySelector<HTMLSpanElement>("[data-flecha]");
    if (flecha) flecha.style.left = `${flechaX}px`;
  };

  return (
    <span className={`relative inline-flex align-middle ${className}`}>
      <Trigger
        type={triggerAsSpan ? undefined : "button"}
        tabIndex={0}
        aria-label={label}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-300"
        onMouseEnter={abrir}
        onMouseLeave={cerrar}
        onFocus={abrir}
        onBlur={cerrar}
        onClick={(e) => {
          e.preventDefault();
          if (triggerAsSpan) e.stopPropagation();
        }}
      >
        <Icon name={iconName} size={iconSize} className={iconClassName} />
      </Trigger>

      {anclaje
        ? createPortal(
            <span
              ref={ubicar}
              role="tooltip"
              style={{ top: 0, left: 0, visibility: "hidden", opacity: 0 }}
              className="group/tip pointer-events-none fixed z-[100002] w-max max-w-[16rem] rounded-lg border border-gray-800 bg-gray-800 px-3 py-2 text-left text-theme-xs leading-snug text-white shadow-lg transition-opacity duration-150 dark:border-gray-700 dark:bg-gray-900"
            >
              {content}
              <span
                data-flecha
                aria-hidden
                className="absolute h-0 w-0 -translate-x-1/2 border-4 border-transparent group-data-[lado=top]/tip:top-full group-data-[lado=top]/tip:-mt-px group-data-[lado=top]/tip:border-t-gray-800 group-data-[lado=bottom]/tip:bottom-full group-data-[lado=bottom]/tip:-mb-px group-data-[lado=bottom]/tip:border-b-gray-800 dark:group-data-[lado=top]/tip:border-t-gray-700 dark:group-data-[lado=bottom]/tip:border-b-gray-700"
              />
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}
