import { createHmac } from "node:crypto";
import { isIP } from "node:net";

type HeaderReader = { get(name: string): string | null };

/** Solo servidor. El proxy de entrada debe sobrescribir la cabecera seleccionada. */
export function signedClientIpHeaders(
  incoming: HeaderReader,
  method: string,
  url: string,
  secret = process.env.CLIENT_IP_FORWARD_SECRET,
  headerName = process.env.CLIENT_IP_HEADER || "x-real-ip",
): Record<string, string> {
  if (!secret || secret.length < 32) return {};
  const raw = incoming.get(headerName)?.trim() ?? "";
  // Hostinger agrega el peer al final de XFF. Nunca usar el primer valor arbitrario.
  const ip = headerName.toLowerCase() === "x-forwarded-for"
    ? raw.split(",").at(-1)?.trim() ?? "" : raw;
  if (!isIP(ip)) return {};
  const agent = (incoming.get("user-agent") ?? "").replace(/[\r\n]/g, "").slice(0, 512);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const payload = [timestamp, method.toUpperCase(), new URL(url).pathname, ip, agent].join("\n");
  return {
    "x-crm-client-ip": ip,
    "x-crm-client-agent": agent,
    "x-crm-client-ts": timestamp,
    "x-crm-client-signature": createHmac("sha256", secret).update(payload).digest("hex"),
  };
}
