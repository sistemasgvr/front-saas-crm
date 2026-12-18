"use client";

import { useState, type ComponentProps } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/src/components/tailadmin/input-group";
import { EyeCloseIcon, EyeIcon } from "@/src/components/tailadmin/icons";
import FieldHint from "@/src/components/form/FieldHint";

interface PasswordInputProps extends Omit<ComponentProps<"input">, "type"> {
  error?: boolean;
  hint?: string;
}

/** Contraseña con botón para mostrarla — el del login de TailAdmin. */
export default function PasswordInput({ error = false, hint, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <InputGroup>
        <InputGroupInput {...props} type={visible ? "text" : "password"} aria-invalid={error || undefined} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="text-gray-500 dark:text-gray-400"
          >
            {visible ? <EyeIcon className="text-current" /> : <EyeCloseIcon className="text-current" />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldHint error={error}>{hint}</FieldHint>
    </div>
  );
}
