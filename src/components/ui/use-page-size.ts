"use client";

import { useSyncExternalStore } from "react";

/** Opciones del selector "Mostrar N". El backend acepta hasta 100 por página. */
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 10;

const STORAGE_KEY = "crm:page-size";
const EVENT = "crm:page-size-change";
/** Respaldo cuando el navegador no deja usar localStorage (modo privado). */
let memoria: number | null = null;

function read(): number {
  if (memoria !== null) return memoria;
  try {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY));
    return (PAGE_SIZE_OPTIONS as readonly number[]).includes(stored) ? stored : DEFAULT_PAGE_SIZE;
  } catch {
    return DEFAULT_PAGE_SIZE;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function write(next: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    memoria = next;
  }
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Filas por página de las listas principales. Una sola preferencia para todo el
 * CRM, recordada en el navegador. En el servidor siempre es el valor por defecto.
 */
export function usePageSize() {
  const pageSize = useSyncExternalStore(subscribe, read, () => DEFAULT_PAGE_SIZE);
  return [pageSize, write] as const;
}
