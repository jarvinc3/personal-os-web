/** Familias de la galería: de dónde sale el diagrama. */
export type ArchitectureGroup = "web" | "back" | "finance"

/** Tipos nativos de Archify que se publican en la galería. */
export type ArchitectureDiagramType =
  | "architecture"
  | "workflow"
  | "sequence"
  | "dataflow"
  | "lifecycle"
  | "erd"
  | "class"
  | "tree"
  | "timeline"
  | "waterfall"

/** Un diagrama publicado: lo que ve la galería y lo que sirve la ruta del HTML. */
export type ArchitectureDiagram = {
  slug: string
  title: string
  description: string
  type: ArchitectureDiagramType
  group: ArchitectureGroup
  /** Ruta del HTML dentro del repositorio, siempre bajo `.archify/`. */
  file: string
  sourceRepo: "personal-os-web" | "personal-os-back"
  sourceRevision: string
  /** Día en que se generó el diagrama, en `AAAA-MM-DD`. */
  updatedAt: string
}

/** Resultado del gate: quién puede ver la galería y el HTML. */
export type ArchitectureAccess = "allowed" | "unauthenticated" | "not-found"
