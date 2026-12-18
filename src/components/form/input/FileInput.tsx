import type { ComponentProps } from "react";
import { FileInput as TemplateFileInput } from "@/src/components/tailadmin/file-input";

interface FileInputProps extends Omit<ComponentProps<"input">, "type"> {
  describedBy?: string;
  invalid?: boolean;
}

/** Selector de archivo de TailAdmin. */
export default function FileInput({ describedBy, invalid, ...props }: FileInputProps) {
  return <TemplateFileInput {...props} aria-describedby={describedBy} aria-invalid={invalid || undefined} />;
}
