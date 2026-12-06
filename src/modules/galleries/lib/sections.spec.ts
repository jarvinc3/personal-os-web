import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

import {
  GALLERY_COMPONENT_METAS,
  GALLERY_METAS_BY_CATEGORY,
} from "../ui-gallery/catalog/manifest.ts"
import {
  COMPONENT_GALLERY_SECTIONS,
  componentGallerySection,
  isComponentGallerySectionId,
  type ComponentGallerySectionId,
} from "../ui-gallery/sections.ts"

const COMPONENTS_ROOT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "ui-gallery"
)
const REPO_ROOT = join(COMPONENTS_ROOT, "../../../..")
const UI_DIR = join(REPO_ROOT, "src/shared/components/ui")
const DEMOS_DIR = join(COMPONENTS_ROOT, "catalog/demos")

/** Declaraciones que comparten los demos de una categoría; no son una ficha. */
const SHARED_DEMOS_FILE = "shared.tsx"

/** Sufijo de las variantes de una ficha que no cabe en un solo archivo. */
const VARIANT_FILE_SUFFIX = ".variants.tsx"

/** Marcas de cada mapa dentro del archivo de una ficha. */
const DEMO_MARKER = "Demos: readonly GalleryDemoItem[]"
const VARIANT_MARKER = "VariantDemos: GalleryVariantGroupDemos"

/** Un archivo por ficha: `<categoría>/<ficha>.tsx`. */
function demoFiles(category: ComponentGallerySectionId): string[] {
  return readdirSync(join(DEMOS_DIR, category))
    .filter(
      (file) =>
        file.endsWith(".tsx") &&
        file !== SHARED_DEMOS_FILE &&
        !file.endsWith(VARIANT_FILE_SUFFIX)
    )
    .sort()
}

function demoSource(
  category: ComponentGallerySectionId,
  ficha: string
): string {
  return readFileSync(join(DEMOS_DIR, category, `${ficha}.tsx`), "utf8")
}

/** Tramo de vista previa: su lista de demos, antes del mapa de variantes. */
function demoRegion(source: string): string {
  const demoStart = source.indexOf(DEMO_MARKER)
  assert.ok(demoStart >= 0, "el archivo no declara sus demos")
  const variantStart = source.indexOf(VARIANT_MARKER)
  return variantStart > demoStart
    ? source.slice(demoStart, variantStart)
    : source.slice(demoStart)
}

function importPathExists(importPath: string): boolean {
  const relative = importPath.replace(/^@\//, "")
  const resolved = join(REPO_ROOT, relative)
  return [
    `${resolved}.ts`,
    `${resolved}.tsx`,
    join(resolved, "index.ts"),
    join(resolved, "index.tsx"),
  ].some((candidate) => existsSync(candidate))
}

test("la galería tiene una categoría por propósito", () => {
  assert.equal(COMPONENT_GALLERY_SECTIONS.length, 12)
  assert.deepEqual(
    COMPONENT_GALLERY_SECTIONS.map((section) => section.id),
    [
      "entradas",
      "selectores",
      "acciones",
      "overlays",
      "tabs",
      "listas",
      "encabezados",
      "estados",
      "avisos",
      "montos",
      "graficos",
      "estructura",
    ]
  )
})

test("cada categoría tiene título, descripción, icono y fichas", () => {
  const ids = new Set<string>()
  for (const section of COMPONENT_GALLERY_SECTIONS) {
    assert.ok(section.title.length > 0, `${section.id} sin título`)
    assert.ok(section.description.length > 0, `${section.id} sin descripción`)
    assert.ok(section.icon, `${section.id} sin icono`)
    assert.ok(
      GALLERY_METAS_BY_CATEGORY[section.id].length > 0,
      `${section.id} sin fichas`
    )
    assert.ok(!ids.has(section.id), `sección repetida: ${section.id}`)
    ids.add(section.id)
  }
})

test("cada ficha tiene los metadatos completos y una ruta real", () => {
  const ids = new Set<string>()
  for (const doc of GALLERY_COMPONENT_METAS) {
    assert.ok(doc.id.length > 0, "ficha sin id")
    assert.ok(doc.name.length > 0, `${doc.id} sin nombre`)
    assert.ok(
      isComponentGallerySectionId(doc.category),
      `${doc.id} sin categoría`
    )
    assert.equal(
      componentGallerySection(doc.category).id,
      doc.category,
      `${doc.id} con categoría distinta`
    )
    assert.ok(doc.description.length > 0, `${doc.id} sin descripción`)
    assert.ok(doc.whenToUse.length > 0, `${doc.id} sin cuándo usarlo`)
    assert.ok(doc.whenNotToUse.length > 0, `${doc.id} sin cuándo no`)
    assert.ok(doc.snippet.length > 0, `${doc.id} sin snippet`)
    assert.ok(doc.anatomy.length > 0, `${doc.id} sin anatomía`)
    assert.ok(doc.variants.length > 0, `${doc.id} sin variantes`)
    assert.ok(doc.props.length > 0, `${doc.id} sin props`)
    assert.ok(
      importPathExists(doc.importPath),
      `${doc.id} apunta a un archivo que no existe: ${doc.importPath}`
    )
    assert.ok(!ids.has(doc.id), `ficha repetida: ${doc.id}`)
    ids.add(doc.id)
  }
})

test("cada ficha de cada categoría tiene su archivo de demos", () => {
  for (const section of COMPONENT_GALLERY_SECTIONS) {
    const documented = GALLERY_METAS_BY_CATEGORY[section.id].map(
      (doc) => `${doc.id}.tsx`
    )
    assert.deepEqual(
      demoFiles(section.id),
      [...documented].sort(),
      `los archivos de ${section.id} no coinciden con sus fichas`
    )
  }
})

test("todos los archivos de /ui/ están documentados", () => {
  const uiComponents = readdirSync(UI_DIR)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.replace(/\.tsx$/, ""))

  for (const name of uiComponents) {
    const importPath = `@/src/shared/components/ui/${name}`
    assert.ok(
      GALLERY_COMPONENT_METAS.some((doc) => doc.importPath === importPath),
      `falta la ficha de ${name}`
    )
  }
})

test("resuelve una categoría por su id y rechaza las demás", () => {
  assert.equal(componentGallerySection("entradas").title, "Entradas y campos")
  assert.equal(isComponentGallerySectionId("estructura"), true)
  assert.equal(isComponentGallerySectionId("inexistente"), false)
  assert.throws(
    () => componentGallerySection("inexistente" as "entradas"),
    /Sección de la galería desconocida/
  )
})

test("cada demo trae el código exacto de lo que pinta", () => {
  for (const section of COMPONENT_GALLERY_SECTIONS) {
    for (const doc of GALLERY_METAS_BY_CATEGORY[section.id]) {
      const region = demoRegion(demoSource(section.id, doc.id))
      const codes = [...region.matchAll(/code:\s*`([\s\S]*?)`/g)]
      assert.ok(
        codes.length > 0,
        `${section.id}/${doc.id} no declara el código de su demo`
      )
      for (const [, code] of codes) {
        assert.ok(code.trim().length > 0, `${section.id}/${doc.id} sin código`)
        assert.ok(
          !/^<[A-Za-z]+Demo\s*\/>$/.test(code.trim()),
          `${section.id}/${doc.id} muestra el ayudante en vez del componente`
        )
        assert.ok(
          !code.includes("GALLERY_"),
          `${section.id}/${doc.id} usa constantes internas de la galería`
        )
      }
    }
  }
})

test("cada ficha declara su anatomía con nombres", () => {
  for (const meta of GALLERY_COMPONENT_METAS) {
    assert.ok(meta.anatomy.length > 0, `${meta.id} sin anatomía`)
    for (const root of meta.anatomy) {
      assert.ok(
        root.name.trim().length > 0,
        `${meta.id} tiene un nodo sin nombre`
      )
    }
  }
})
