"use client";

import Button from "@/src/components/ui/button/Button";
import { Icon } from "@/src/components/ui/Icon";
import { mensajeErrorConsulta } from "@/src/components/ui/PageLoader";

function esErrorRed(error: Error): boolean {
  const msg = error.message.toLowerCase();
  return (
    msg.includes("no se pudo conectar") ||
    msg.includes("no respondió a tiempo") ||
    msg.includes("servidor")
  );
}

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const red = esErrorRed(error);

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 px-6 py-12 text-center">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full ${
          red
            ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
            : "bg-red-50 text-red-500 dark:bg-red-500/10"
        }`}
      >
        <Icon name={red ? "mdi:cloud-off-outline" : "mdi:alert-circle-outline"} size={24} />
      </div>
      <div className="max-w-sm space-y-1">
        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
          {red ? "Servidor no disponible" : "Algo salió mal"}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400" role="alert">
          {mensajeErrorConsulta(error)}
        </p>
      </div>
      <Button size="sm" startIcon={<Icon name="mdi:refresh" size={16} />} onClick={reset}>Reintentar</Button>
    </div>
  );
}
