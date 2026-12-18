"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Button from "@/src/components/ui/button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/tailadmin/popover";
import { Icon } from "@/src/components/ui/Icon";
import { guideMatches } from "./catalog";
import { useGuides } from "./GuideProvider";

export default function GuideLauncher() {
  const context = useGuides();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (!context) return null;
  const current = context.guides.filter((g) => guideMatches(g, pathname));
  return (
    <div className="relative shrink-0" data-tour="guide-launcher">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" size="icon" aria-label="Recorrido de esta pantalla" className="text-gray-500 lg:size-11 dark:text-gray-400">
              <Icon name="mdi:help-circle-outline" size={20} />
            </Button>
          }
        />
        <PopoverContent
          align="end"
          className="w-72 max-w-[calc(100vw-2rem)] border border-solid border-gray-200 p-3 shadow-theme-lg dark:border-gray-800"
        >
          <p className="px-2 pb-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
            Aprender en esta pantalla
          </p>
          {current.map((g) => (
            <div
              key={g.id}
              className="mb-2 rounded-lg bg-gray-50 p-2 dark:bg-white/5"
            >
              <button
                type="button"
                disabled={context.busy}
                className="w-full text-start text-sm font-medium text-gray-800 disabled:opacity-50 dark:text-gray-100"
                onClick={() => {
                  setOpen(false);
                  void context.start(
                    g.id,
                    !context.storage.tours[g.id]?.completed,
                  );
                }}
              >
                <span className="me-1 text-brand-500">▶</span> {g.title}
              </button>
              {context.storage.tours[g.id] &&
                !context.storage.tours[g.id].completed && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      void context.start(g.id);
                    }}
                    className="mt-1 text-xs text-gray-500 underline dark:text-gray-400"
                  >
                    Reiniciar recorrido
                  </button>
                )}
            </div>
          ))}
          {current.length === 0 && (
            <p className="px-2 pb-3 text-sm text-gray-500 dark:text-gray-400">
              Encuentra los recorridos por módulo en la guía.
            </p>
          )}
          <Link
            href="/ayuda"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
          >
            <Icon name="mdi:compass-outline" size={18} /> Todos los recorridos
          </Link>
        </PopoverContent>
      </Popover>
    </div>
  );
}
