export interface OrganizacionAdmin {
  limiteUsuarios: number | null;
  usuariosActivos: number;
  id: string;
  nombre: string;
  slug: string;
  razonSocial: string | null;
  documentoFiscal: string | null;
  emailContacto: string | null;
  telefonoContacto: string | null;
  logoUrl: string | null;
  pais: string | null;
  zonaHoraria: string;
  rubro: string;
  notas: string | null;
  estado: number;
  fechaCreacion: string;
}

export interface UsuarioAdmin {
  id: string;
  email: string;
  nombre: string;
  apellido: string | null;
  telefono: string | null;
  esAdminPlataforma: boolean;
  estado: number;
  ultimoLogin: string | null;
  fechaCreacion: string;
}

export interface UsuarioAdminDetalle extends UsuarioAdmin {
  organizaciones: {
    organizacionId: string;
    organizacionNombre: string;
    rol: "PROPIETARIO" | "ADMINISTRADOR" | "USUARIO";
    estado: number;
  }[];
}

export interface ModuloGrupo {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  orden: number;
  estado: number;
}
export interface GrupoMatriz {
  grupo: ModuloGrupo;
  habilitado: "todos" | "parcial" | "ninguno";
  modulos: ModuloMatriz[];
}

export interface ModuloAdmin {
  grupoId: string | null;
  grupo: ModuloGrupo | null;
  requiere: string[];
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  orden: number;
  estado: number;
}

export interface ModuloMatriz {
  requiere: string[];
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  orden: number;
  habilitado: boolean;
}

export interface FiltroAdminOrganizaciones {
  page?: number;
  pageSize?: number;
  q?: string;
  estado?: 0 | 1;
}

export interface FiltroAdminUsuarios extends FiltroAdminOrganizaciones {
  esAdminPlataforma?: 0 | 1;
}

export interface ListaOrganizacionesResultado {
  data: OrganizacionAdmin[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ListaUsuariosResultado {
  data: UsuarioAdmin[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type CategoriaBitacora =
  | "configuracion"
  | "usuarios"
  | "integraciones"
  | "leads"
  | "inmuebles"
  | "chats"
  | "sesion"
  | "admin"
  | "otros";

export interface RegistroBitacora {
  id: string;
  fecha: string;
  accion: string;
  categoria: CategoriaBitacora;
  metodo: string;
  ruta: string;
  /** Ruta con ids de usuario cambiados por su nombre. */
  rutaLegible: string;
  /** Lo enviado en la solicitud (saneado, con nombres); null si no se guardó. */
  detalle: unknown;
  estadoHttp: number;
  exito: boolean;
  duracionMs: number;
  ip: string | null;
  userAgent: string | null;
  errorMensaje: string | null;
  usuario: { id: string; nombre: string; email: string | null; esAdminPlataforma: boolean } | null;
}

export interface FiltroBitacora {
  page: number;
  pageSize: number;
  categoria?: CategoriaBitacora;
  usuarioId?: string;
  resultado?: "exito" | "error";
  desde?: string;
  hasta?: string;
}

export interface BitacoraResultado {
  data: RegistroBitacora[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  usuarios: { id: string; nombre: string; email: string }[];
}
