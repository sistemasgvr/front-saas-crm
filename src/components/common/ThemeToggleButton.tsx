"use client";

import Button from "@/src/components/ui/button/Button";
import { MoonIcon, SunIcon } from "@/src/components/tailadmin/icons";
import { useTheme } from "@/src/context/ThemeContext";
import { cn } from "@/src/lib/cn";

/** Claro/oscuro de TailAdmin: `header` es cuadrado con borde; `floating`, el redondo del login. */
export function ThemeToggleButton({ variant = "header" }: { variant?: "header" | "floating" }) {
  const { toggleTheme, theme } = useTheme();

  return (
    <Button
      variant={variant === "header" ? "outline" : "primary"}
      size="icon-lg"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className={cn(variant === "floating" && "size-14 rounded-full")}
    >
      <MoonIcon className="block dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  );
}
