import type { ReactNode } from "react";
import Link from "next/link";
import { Alert as TemplateAlert, AlertDescription, AlertTitle } from "@/src/components/tailadmin/alert";
import { CheckCircleIcon, InfoIcon, OctagonAlertIcon, AlertIcon } from "@/src/components/tailadmin/icons";

interface AlertProps {
  variant: "success" | "error" | "warning" | "info";
  title?: string;
  message: ReactNode;
  showLink?: boolean;
  linkHref?: string;
  linkText?: string;
  /** Debajo del mensaje: botones, enlaces. */
  children?: ReactNode;
}

const ICONOS = { success: CheckCircleIcon, error: OctagonAlertIcon, warning: AlertIcon, info: InfoIcon };

/** Aviso de TailAdmin con título opcional y contenido extra. */
export default function Alert({ variant, title, message, showLink = false, linkHref = "#", linkText = "Ver más", children }: AlertProps) {
  const Icono = ICONOS[variant];
  return (
    <TemplateAlert variant={variant === "error" ? "destructive" : variant} className="p-4">
      <Icono className="size-5" />
      {title ? <AlertTitle>{title}</AlertTitle> : null}
      <AlertDescription className="min-w-0">
        <div>{message}</div>
        {showLink && (
          <Link href={linkHref} className="mt-3 inline-block text-sm font-medium text-gray-500 underline dark:text-gray-400">
            {linkText}
          </Link>
        )}
        {children}
      </AlertDescription>
    </TemplateAlert>
  );
}
