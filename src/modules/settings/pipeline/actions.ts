"use server";

import { apiFetch, ApiError } from "@/src/lib/api";
import type {
  ImpactoPipelineEstado,
  PipelineConfigOverride,
  PipelineConfigResponse,
} from "./types";
import { runAction } from "@/src/lib/server-action";
import type { ActionResult } from "@/src/lib/action-result";

function fail(error: unknown, fallback: string): never {
  throw new Error(error instanceof ApiError ? error.message : fallback);
}

export async function impactoPipelineConfigAction(
  config: PipelineConfigOverride | null,
): Promise<ActionResult<{ impactos: ImpactoPipelineEstado[] }>> {
  return runAction(async () => {
    try {
      return await apiFetch<{ impactos: ImpactoPipelineEstado[] }>(
        "/organizations/current/pipeline-config/impacto",
        { method: "POST", body: JSON.stringify({ config }) },
      );
    } catch (error) {
      fail(error, "No se pudo calcular el impacto en los leads");
    }
  });
}

export async function updatePipelineConfigAction(
  config: PipelineConfigOverride | null,
): Promise<ActionResult<PipelineConfigResponse>> {
  return runAction(async () => {
    try {
      return await apiFetch<PipelineConfigResponse>("/organizations/current/pipeline-config", {
        method: "PATCH",
        body: JSON.stringify({ config }),
      });
    } catch (error) {
      fail(error, "No se pudo guardar la configuración del pipeline");
    }
  });
}
