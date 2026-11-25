export interface EmbudoPipelineConfig {
  estados: string[];
  transiciones: Record<string, string[]>;
  etiquetas?: Record<string, string>;
}

export interface PipelineConfigOverride {
  COMPRA: EmbudoPipelineConfig;
  VENTA: EmbudoPipelineConfig;
  OTRO: EmbudoPipelineConfig;
}

/** Leads de `tipoLead` en `desde` que retroceden a `hacia` si se guarda. */
export interface ImpactoPipelineEstado {
  tipoLead: "COMPRA" | "VENTA" | "OTRO";
  desde: string;
  hacia: string;
  cantidad: number;
}

export interface PipelineConfigResponse {
  config: PipelineConfigOverride | null;
  defaults: PipelineConfigOverride;
  usandoOverride: boolean;
}
