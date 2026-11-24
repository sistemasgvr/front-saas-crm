import { headers } from "next/headers";
import { signedClientIpHeaders } from "./client-ip";

/** Reenvío exclusivamente interno. No copia cookies ni cabeceras arbitrarias. */
export async function backendFetch(url: string, init: RequestInit = {}, incoming?: Headers): Promise<Response> {
  const source = incoming ?? await headers();
  const outgoing = new Headers(init.headers);
  // Los valores aportados por un llamador no sustituyen una firma calculada aquí.
  for (const name of ["x-crm-client-ip", "x-crm-client-agent", "x-crm-client-ts", "x-crm-client-signature"]) outgoing.delete(name);
  for (const [name, value] of Object.entries(signedClientIpHeaders(source, init.method ?? "GET", url))) outgoing.set(name, value);
  return fetch(url, { ...init, headers: outgoing });
}
