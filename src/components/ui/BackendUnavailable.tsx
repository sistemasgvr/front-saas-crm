"use client";

import { useRouter } from "next/navigation";
import Button from "@/src/components/ui/button/Button";
import { Icon } from "@/src/components/ui/Icon";

/** Pantalla amable cuando el API no responde (backend caído / sin red). */
export default function BackendUnavailable({
  message = "No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.",
}: {
  message?: string;
}) {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 dark:bg-gray-900">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
        <Icon name="mdi:cloud-off-outline" size={28} />
      </div>
      <div className="max-w-md space-y-2 text-center">
        <h1 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Servidor no disponible
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{message}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Si estás en desarrollo, comprueba que el backend (`npm run start:dev`) esté en marcha.
        </p>
      </div>
      <Button size="sm" onClick={() => router.refresh()} startIcon={<Icon name="mdi:refresh" size={18} />}>
        Reintentar
      </Button>
    </div>
  );
}
