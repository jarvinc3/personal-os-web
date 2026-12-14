import type {
  ArchitectureDiagramType,
  ArchitectureGroup,
} from "@/src/modules/architecture/types/architecture.types"

/** Carpeta del repositorio donde Archify deja los diagramas entregados. */
export const ARCHITECTURE_ROOT_DIR = ".archify"

/** Segmento de la ruta que devuelve el HTML de un diagrama. */
export const ARCHITECTURE_VIEW_SEGMENT = "view"

/** Rol de app que puede ver los diagramas; no sale del JWT de Supabase. */
export const ARCHITECTURE_ADMIN_ROLE = "ADMIN"

/** Entorno de Vercel que apaga la galería y el HTML. */
export const ARCHITECTURE_BLOCKED_VERCEL_ENV = "production"

export const ARCHITECTURE_GROUP_LABELS: Record<ArchitectureGroup, string> = {
  web: "Web",
  back: "Back",
  finance: "Finanzas",
}

export const ARCHITECTURE_GROUP_ORDER: readonly ArchitectureGroup[] = [
  "web",
  "back",
  "finance",
]

export const ARCHITECTURE_TYPE_LABELS: Record<ArchitectureDiagramType, string> =
  {
    architecture: "Arquitectura",
    workflow: "Flujo",
    sequence: "Secuencia",
    dataflow: "Datos",
    lifecycle: "Estados",
    erd: "Modelo de datos",
    class: "Contratos",
    tree: "Árbol",
    timeline: "Historia",
    waterfall: "Tiempos",
  }

/**
 * CSP del HTML de Archify: es autocontenido, con scripts y estilos inline y
 * gráficos en SVG. Nada se carga de la red, así que `connect-src` queda cerrado.
 */
export const ARCHITECTURE_DOCUMENT_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src data: blob:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ")
