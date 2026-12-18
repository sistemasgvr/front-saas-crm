import { FieldDescription, FieldError } from "@/src/components/tailadmin/field";

/** Texto bajo un campo: ayuda o error, con los estilos de TailAdmin. */
export default function FieldHint({ error = false, children }: { error?: boolean; children?: string }) {
  if (!children) return null;
  return error ? (
    <FieldError className="mt-2">{children}</FieldError>
  ) : (
    <FieldDescription className="mt-2 last:mt-2 nth-last-2:mt-2">{children}</FieldDescription>
  );
}
