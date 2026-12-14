import { ARCHITECTURE_DIAGRAMS } from "@/src/modules/architecture/constants/manifest"
import type {
  ArchitectureDiagram,
  ArchitectureGroup,
} from "@/src/modules/architecture/types/architecture.types"

/** Un slug solo lleva minúsculas, números y guiones; nunca barras ni puntos. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isArchitectureSlug(value: string): boolean {
  return SLUG_PATTERN.test(value)
}

/** El diagrama publicado con ese slug, o `null` si no existe. */
export function findArchitectureDiagram(
  slug: string
): ArchitectureDiagram | null {
  if (!isArchitectureSlug(slug)) {
    return null
  }
  return ARCHITECTURE_DIAGRAMS.find((diagram) => diagram.slug === slug) ?? null
}

/** Grupo pedido, o `null` cuando la galería muestra todos. */
export function toArchitectureGroupFilter(
  value: string
): ArchitectureGroup | null {
  if (value === "web" || value === "back" || value === "finance") {
    return value
  }
  return null
}

/** Diagramas del grupo y que contienen el texto en título, slug o descripción. */
export function filterArchitectureDiagrams(
  diagrams: readonly ArchitectureDiagram[],
  { group, query }: { group: ArchitectureGroup | null; query: string }
): ArchitectureDiagram[] {
  const term = query.trim().toLowerCase()

  return diagrams.filter((diagram) => {
    if (group && diagram.group !== group) {
      return false
    }
    if (!term) {
      return true
    }
    return (
      diagram.title.toLowerCase().includes(term) ||
      diagram.slug.includes(term) ||
      diagram.description.toLowerCase().includes(term)
    )
  })
}
