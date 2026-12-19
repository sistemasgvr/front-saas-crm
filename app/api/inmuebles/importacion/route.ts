import { apiFetch, ApiError } from "@/src/lib/api";
import { getAccessToken } from "@/src/lib/session";
import { sameOrigin } from "@/src/lib/same-origin";

const MAX_ARCHIVO = 2 * 1024 * 1024;
const MAX_MULTIPART = MAX_ARCHIVO + 64 * 1024;

/**
 * Proxy de subida del Excel de inmuebles (las server actions tienen un límite
 * de 1 MB). `?paso=previsualizar` solo valida; sin `paso`, importa.
 */
export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request))
    return Response.json(
      { message: "Solicitud no permitida" },
      { status: 403 },
    );
  if (!(await getAccessToken()))
    return Response.json({ message: "Sin sesión activa" }, { status: 401 });

  const previsualizar =
    new URL(request.url).searchParams.get("paso") === "previsualizar";
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new ApiError(400, "Selecciona el archivo Excel");
    const chunks: Uint8Array[] = [];
    let length = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > MAX_MULTIPART) {
          await reader.cancel();
          throw new ApiError(413, "El archivo debe pesar como máximo 2 MB");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }

    let input: FormData;
    try {
      input = await new Request(request.url, {
        method: "POST",
        headers: { "Content-Type": request.headers.get("content-type") ?? "" },
        body: bytes,
      }).formData();
    } catch {
      throw new ApiError(
        400,
        "El archivo no se pudo leer. Selecciónalo de nuevo.",
      );
    }
    const file = input.get("archivo");
    if (!(file instanceof File) || !file.size)
      throw new ApiError(400, "Selecciona el archivo Excel");
    if (file.size > MAX_ARCHIVO)
      throw new ApiError(413, "El archivo debe pesar como máximo 2 MB");

    const body = new FormData();
    body.set("archivo", file);
    const resultado = await apiFetch<unknown>(
      previsualizar
        ? "/inmuebles/importacion/previsualizar"
        : "/inmuebles/importacion",
      { method: "POST", body, timeoutMs: 60_000 },
    );
    return Response.json(resultado);
  } catch (error) {
    return Response.json(
      {
        message:
          error instanceof ApiError
            ? error.message
            : "No se pudo procesar el archivo. Intenta de nuevo.",
      },
      { status: error instanceof ApiError ? error.status || 502 : 500 },
    );
  }
}
