"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { Popover, PopoverArrow, PopoverContent } from "@/src/components/tailadmin/popover";
import { tooltipContentVariants } from "@/src/components/tailadmin/tooltip";
import { Icon } from "@/src/components/ui/Icon";
import { cn } from "@/src/lib/cn";

interface HelpTooltipProps {
  content: string;
  /** Texto accesible del botón (lectores de pantalla). */
  label?: string;
  className?: string;
  iconSize?: number;
  /** Lado preferido; si no entra en pantalla se usa el contrario. */
  placement?: "top" | "bottom";
  align?: "center" | "end";
  iconName?: string;
  iconClassName?: string;
  /** Dentro de otro botón: dibuja un `span` (no se puede anidar `button`). */
  triggerAsSpan?: boolean;
}

/**
 * Ayuda (?) con el estilo del `tooltip` de TailAdmin. Se apoya en `popover` con
 * apertura al pasar el puntero porque un tooltip no abre al tocar en el celular.
 */
export default function HelpTooltip({
  content,
  label = "Más información",
  className,
  iconSize = 16,
  placement = "top",
  align = "center",
  iconName = "mdi:help-circle-outline",
  iconClassName,
  triggerAsSpan = false,
}: HelpTooltipProps) {
  return (
    <span className={cn("relative inline-flex align-middle", className)}>
      <Popover>
        <PopoverPrimitive.Trigger
          openOnHover
          delay={0}
          nativeButton={!triggerAsSpan}
          render={triggerAsSpan ? <span /> : undefined}
          aria-label={label}
          onClick={(event) => {
            if (triggerAsSpan) event.stopPropagation();
          }}
          className="inline-flex size-5 items-center justify-center rounded-full text-gray-400 transition-colors outline-hidden hover:bg-gray-100 hover:text-gray-700 focus-visible:ring-3 focus-visible:ring-brand-500/20 dark:hover:bg-white/10 dark:hover:text-gray-300"
        >
          <Icon name={iconName} size={iconSize} className={iconClassName} />
        </PopoverPrimitive.Trigger>
        <PopoverContent
          side={placement}
          align={align}
          sideOffset={6}
          initialFocus={false}
          className={cn(
            tooltipContentVariants(),
            "block w-max max-w-64 py-2 text-start leading-normal whitespace-normal text-white select-text dark:bg-gray-800 dark:text-white",
          )}
        >
          {content}
          <PopoverArrow className="data-[side=bottom]:before:bg-gray-900 data-[side=top]:before:bg-gray-900 dark:data-[side=bottom]:before:bg-gray-800 dark:data-[side=top]:before:bg-gray-800" />
        </PopoverContent>
      </Popover>
    </span>
  );
}
