import type { ComponentProps } from "react";
import { Textarea } from "@/src/components/tailadmin/textarea";
import FieldHint from "@/src/components/form/FieldHint";

interface TextareaProps extends ComponentProps<"textarea"> {
  error?: boolean;
  hint?: string;
}

/** Área de texto de TailAdmin. */
export default function TextArea({ rows = 3, error = false, hint, ...props }: TextareaProps) {
  return (
    <div>
      <Textarea {...props} rows={rows} aria-invalid={error || undefined} />
      <FieldHint error={error}>{hint}</FieldHint>
    </div>
  );
}
