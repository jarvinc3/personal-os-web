import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ComponentDocTemplate } from "@/src/modules/galleries/ui-gallery/component-doc-template"
import { galleryMetasInCategory } from "@/src/modules/galleries/ui-gallery/catalog/manifest"
import type {
  GalleryComponentDoc,
  GalleryDemoItem,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const BUTTON_DOC = galleryMetasInCategory("acciones").find(
  (meta) => meta.id === "button"
)

if (!BUTTON_DOC) {
  throw new Error("la ficha de Button no está en el catálogo")
}

const DEMOS: readonly GalleryDemoItem[] = [
  {
    label: "Con icono",
    code: `<Button>\n  <PlusIcon />\n  Nuevo\n</Button>`,
    node: createElement("span", null, "Nuevo"),
  },
]

function renderDoc(overrides: Partial<GalleryComponentDoc> = {}) {
  const doc: GalleryComponentDoc = {
    ...BUTTON_DOC,
    demos: DEMOS,
    variantDemos: {
      variant: [
        { label: "outline", node: createElement("span", null, "Outline") },
      ],
    },
    ...overrides,
  }

  return renderToStaticMarkup(createElement(ComponentDocTemplate, { doc }))
}

describe("ficha de documentación de la galería", () => {
  it("pinta la vista previa con su código y las secciones de la ficha", () => {
    const html = renderDoc()

    assert.match(html, /Vista previa/)
    assert.match(html, /Descripción/)
    assert.match(html, /Cuándo usarlo\./)
    assert.match(html, /Cuándo no\./)
    assert.match(html, /Composición/)
    assert.match(html, /Variantes y estados/)
    assert.match(html, /API/)
    assert.match(html, /Con icono/)
    assert.match(html, new RegExp(BUTTON_DOC.importPath))
  })

  it("muestra el import del snippet y la tabla de props", () => {
    const html = renderDoc()

    assert.match(html, /importación/)
    assert.match(html, /usar|uso/i)
    for (const prop of BUTTON_DOC.props) {
      assert.match(
        html,
        new RegExp(prop.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      )
    }
  })

  it("dibuja la anatomía en árbol y avisa cuando no tiene composición", () => {
    assert.match(renderDoc(), /Button/)

    const flat = renderDoc({
      anatomy: [{ name: "Button" }],
      subcomponents: [],
    })
    assert.match(flat, /No tiene una composición anidada\./)
  })

  it("lists the subcomponents and draws the nested composition", () => {
    const html = renderDoc({
      subcomponents: ["CardHeader", "CardContent"],
      anatomy: [
        {
          name: "Card",
          children: [{ name: "CardHeader" }, { name: "CardContent" }],
        },
      ],
    })

    assert.match(html, /CardHeader/)
    assert.match(html, /CardContent/)
    assert.doesNotMatch(html, /No tiene una composición anidada\./)
  })

  it("omits the import when the snippet has none", () => {
    const html = renderDoc({ snippet: "<Button>Nuevo</Button>" })

    assert.doesNotMatch(html, /importación/)
    assert.match(html, /Uso/)
  })

  it("omite los grupos de variantes que no tienen ejemplos", () => {
    const withExamples = renderDoc({
      variantDemos: {
        variant: [
          {
            label: "Solo en el grupo",
            node: createElement("span", null, "Outline"),
          },
        ],
      },
    })
    const withoutExamples = renderDoc({ variantDemos: { variant: [] } })

    assert.match(withExamples, /Solo en el grupo/)
    assert.doesNotMatch(withoutExamples, /Solo en el grupo/)
  })
})
