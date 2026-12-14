import { relative, resolve } from "node:path"

import { ARCHITECTURE_ROOT_DIR } from "@/src/modules/architecture/constants/architecture"
import { findArchitectureDiagram } from "@/src/modules/architecture/lib/architecture-catalog"

/**
 * Ruta absoluta del HTML de un diagrama, o `null` si el slug no está en el
 * manifest. El manifest es la única entrada: ningún slug se traduce a una ruta
 * arbitraria.
 */
export function resolveArchitectureDocumentPath({
  slug,
  projectRoot,
}: {
  slug: string
  projectRoot: string
}): string | null {
  const diagram = findArchitectureDiagram(slug)
  if (!diagram) {
    return null
  }

  const root = resolve(projectRoot, ARCHITECTURE_ROOT_DIR)
  const documentPath = resolve(projectRoot, diagram.file)
  if (!isInsideRoot({ root, candidate: documentPath })) {
    return null
  }
  return documentPath
}

/** `true` si la ruta resuelta sigue dentro de la carpeta de diagramas. */
export function isInsideRoot({
  root,
  candidate,
}: {
  root: string
  candidate: string
}): boolean {
  const relativePath = relative(root, candidate)
  if (!relativePath) {
    return false
  }
  return !relativePath.startsWith("..")
}
