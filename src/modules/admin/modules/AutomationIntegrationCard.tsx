"use client";
import Checkbox from "@/src/components/form/input/Checkbox";
import PasswordInput from "@/src/components/form/input/PasswordInput";
import Input from "@/src/components/form/input/InputField";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getAutomationIntegration,
  guardarAutomationIntegration,
} from "./queries";
import type { AutomationIntegration } from "./integration-types";
import {
  resolverControl,
  ErrorControl,
} from "@/src/modules/chats/control-types";
import { Icon } from "@/src/components/ui/Icon";
import Button from "@/src/components/ui/button/Button";
import Modal from "@/src/components/ui/modal/Modal";
import ModalFooter from "@/src/components/ui/modal/ModalFooter";
import ModalHeading from "@/src/components/ui/modal/ModalHeading";
const key = ["admin", "automations", "integration"];
export default function AutomationIntegrationCard() {
  const [open, setOpen] = useState(false);
  const q = useQuery({
    queryKey: key,
    queryFn: getAutomationIntegration,
    retry: false,
  });
  return (
    <div
      className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 dark:bg-white/5 text-gray-800 dark:text-gray-100"
      aria-label="Integración n8n de plataforma"
    >
      <span className="flex items-center gap-2 text-sm">
        <Icon name="mdi:lan-connect" size={18} />
        n8n{" "}
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {q.isLoading
            ? "Cargando…"
            : q.isError
              ? "No disponible"
              : q.data?.configurada
                ? "Configurado · ejecución pendiente"
                : "Sin configurar"}
        </span>
      </span>
      <Button
        size="sm"
        startIcon={<Icon name={q.isError ? "mdi:refresh" : "mdi:cog-outline"} size={16} />}
        variant="outline"
        onClick={() => (q.isError ? void q.refetch() : setOpen(true))}
        disabled={q.isLoading}
      >
        {q.isError ? "Reintentar" : "Configurar"}
      </Button>
      {open && q.data && (
        <IntegrationForm
          key={q.data.version}
          data={q.data}
          close={() => setOpen(false)}
        />
      )}
    </div>
  );
}
function IntegrationForm({
  data,
  close,
}: {
  data: AutomationIntegration;
  close: () => void;
}) {
  const cache = useQueryClient();
  const [url, setUrl] = useState(data.webhookUrl);
  const [header, setHeader] = useState(data.headerNombre);
  const [secret, setSecret] = useState("");
  const [remove, setRemove] = useState(false);
  const mutation = useMutation({
    mutationFn: async () =>
      resolverControl(
        await guardarAutomationIntegration({
          webhookUrl: url.trim(),
          headerNombre: header.trim(),
          version: data.version,
          ...(secret ? { secreto: secret } : {}),
          ...(remove ? { eliminarSecreto: true } : {}),
        }),
      ),
    onSuccess: async (value) => {
      await cache.cancelQueries({ queryKey: key });
      cache.setQueryData(key, value);
      setSecret("");
      close();
      toast.success("Conexión n8n guardada");
    },
    onError: (error) => {
      setSecret("");
      if (error instanceof ErrorControl && error.status === 409) {
        close();
        void cache.invalidateQueries({ queryKey: key });
      }
    },
    meta: { silent: true },
  });
  return (
    <Modal
      open
      onClose={close}
      className="sm:max-w-lg"
      header={<ModalHeading title="Conexión n8n" icon="mdi:lan-connect" />}
      footer={
        <ModalFooter error={mutation.isError ? mutation.error.message : undefined}>
          <Button size="sm" variant="outline" disabled={mutation.isPending} onClick={close}>Cancelar</Button>
          <Button type="submit" form="n8n-form" size="sm" loading={mutation.isPending} startIcon={<Icon name="mdi:content-save-outline" size={16} />}>Guardar</Button>
        </ModalFooter>
      }
    >
      <form
        id="n8n-form"
        className="space-y-5 px-6 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
      >
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          <span className="mb-2 flex items-center gap-2"><Icon name="mdi:link-variant" size={16} />URL del webhook</span>
          <Input
            type="url"
            required
            maxLength={2048}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://n8n.example.com/webhook/crm"
            disabled={mutation.isPending}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          <span className="mb-2 flex items-center gap-2"><Icon name="mdi:shield-key-outline" size={16} />Cabecera de autenticación</span>
          <Input
            required
            maxLength={100}
            value={header}
            onChange={(e) => setHeader(e.target.value)}
            disabled={mutation.isPending}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          <span className="mb-2 flex items-center gap-2"><Icon name="mdi:key-outline" size={16} />Secreto</span>
          <PasswordInput
            autoComplete="new-password"
            minLength={16}
            maxLength={4096}
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            disabled={remove || mutation.isPending}
            placeholder={
              data.credencialConfigurada
                ? "Guardado · dejar vacío para conservar"
                : "Sin configurar"
            }
          />
        </label>
        {data.credencialConfigurada && (
          <Checkbox
            label="Eliminar secreto guardado"
            checked={remove}
            disabled={mutation.isPending}
            onChange={(checked) => {
              setRemove(checked);
              setSecret("");
            }}
          />
        )}
        <p className="flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-600 dark:bg-white/5 dark:text-gray-400">
          <Icon name="mdi:information-outline" size={16} />Configura la misma cabecera en n8n. Ejecución pendiente de Fase 2.
        </p>
      </form>
    </Modal>
  );
}
