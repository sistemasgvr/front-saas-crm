import { Spinner as TemplateSpinner } from "@/src/components/tailadmin/spinner";

export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return <TemplateSpinner className={className} style={{ width: size, height: size }} aria-label="Cargando" />;
}
