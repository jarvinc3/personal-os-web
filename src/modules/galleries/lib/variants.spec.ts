import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import { GALLERY_METAS_BY_CATEGORY } from "../ui-gallery/catalog/manifest.ts"
import type { GalleryComponentMeta } from "../ui-gallery/catalog/types.ts"
import type { ComponentGallerySectionId } from "../ui-gallery/sections.ts"

const DEMOS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "ui-gallery/catalog/demos"
)

/** Categorías que ya pintan sus variantes; crece una ola por issue. */
const COVERED_CATEGORIES: readonly ComponentGallerySectionId[] = [
  "entradas",
  "selectores",
  "acciones",
  "overlays",
  "avisos",
  "tabs",
  "listas",
  "encabezados",
  "estados",
  "montos",
  "graficos",
  "estructura",
]

/** Marca del mapa de variantes dentro del archivo de una ficha. */
const VARIANT_MARKER = "VariantDemos: GalleryVariantGroupDemos"

/** Sufijo de las variantes de una ficha que no cabe en un solo archivo. */
const VARIANT_FILE_SUFFIX = ".variants.tsx"

/** Claves de cada grupo de variantes: el nombre del grupo. */
const GROUP_KEY = /^ {2}(?:"([^"]+)"|([A-Za-z_$][\w$]*)):\s*\[/gm

const LABEL = /label: "([^"]*)"/g

/**
 * Cada ficha declara sus ejemplos de variantes en su propio archivo de la
 * categoría; las fichas que no caben en un archivo dejan las variantes al lado
 * en `<ficha>.variants.tsx`. Se lee el fuente y no el módulo: montar los demos
 * carga React y no hace falta para revisar la estructura.
 */
function variantSource(
  category: ComponentGallerySectionId,
  ficha: string
): string {
  const source = readFileSync(join(DEMOS_DIR, category, `${ficha}.tsx`), "utf8")
  const marker = source.indexOf(VARIANT_MARKER)
  if (marker >= 0) {
    return source.slice(marker + VARIANT_MARKER.length)
  }

  const splitPath = join(DEMOS_DIR, category, `${ficha}${VARIANT_FILE_SUFFIX}`)
  assert.ok(
    existsSync(splitPath),
    `${category}/${ficha} no declara sus variantes`
  )
  const splitSource = readFileSync(splitPath, "utf8")
  const splitMarker = splitSource.indexOf(VARIANT_MARKER)
  assert.ok(splitMarker >= 0, `${category}/${ficha} sin mapa de variantes`)
  return splitSource.slice(splitMarker + VARIANT_MARKER.length)
}

/** Bloques de una clave, desde la clave hasta la siguiente. */
function keyedBlocks(source: string, key: RegExp): Map<string, string> {
  const matches = [...source.matchAll(key)]
  const blocks = new Map<string, string>()

  matches.forEach((match, index) => {
    const from = match.index ?? 0
    const to = matches[index + 1]?.index ?? source.length
    blocks.set(match[1] ?? match[2], source.slice(from, to))
  })

  return blocks
}

type CoveredFicha = {
  category: ComponentGallerySectionId
  meta: GalleryComponentMeta
  groups: Map<string, string>
}

/** Cada ficha cubierta con su fuente ya partida por grupo de variantes. */
function coveredFichas(): CoveredFicha[] {
  const covered: CoveredFicha[] = []

  for (const category of COVERED_CATEGORIES) {
    for (const meta of GALLERY_METAS_BY_CATEGORY[category]) {
      covered.push({
        category,
        meta,
        groups: keyedBlocks(variantSource(category, meta.id), GROUP_KEY),
      })
    }
  }

  return covered
}

test("cada ficha cubierta pinta cada grupo de variantes con su etiqueta", () => {
  for (const { category, meta, groups } of coveredFichas()) {
    for (const variant of meta.variants) {
      const group = groups.get(variant.name)
      assert.ok(
        group,
        `${category}/${meta.id} no pinta el grupo ${variant.name}`
      )

      const labels = [...group.matchAll(LABEL)].map((match) => match[1])
      assert.ok(
        labels.length > 0,
        `${category}/${meta.id}/${variant.name} no tiene ejemplos pintados`
      )
      assert.ok(
        labels.every((label) => label.trim().length > 0),
        `${category}/${meta.id}/${variant.name} tiene una etiqueta vacía`
      )
      assert.equal(
        new Set(labels).size,
        labels.length,
        `${category}/${meta.id}/${variant.name} repite una etiqueta`
      )
    }
  }
})

test("los ejemplos de variantes usan los grupos declarados por su ficha", () => {
  for (const { category, meta, groups } of coveredFichas()) {
    for (const groupName of groups.keys()) {
      assert.ok(
        meta.variants.some((variant) => variant.name === groupName),
        `${category}/${meta.id} pinta un grupo inexistente: ${groupName}`
      )
    }
  }
})
