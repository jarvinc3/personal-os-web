import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { RecycleBinList } from "./recycle-bin-list.tsx"

function renderList(props: Parameters<typeof RecycleBinList>[0]): string {
  return renderToStaticMarkup(createElement(RecycleBinList, props))
}

describe("RecycleBinList", () => {
  it("muestra el vacío cuando no hay filas", () => {
    const html = renderList({
      title: "Archivados",
      emptyTitle: "Sin archivados",
      emptyDescription: "Aquí aparecen los archivados.",
      rows: [],
    })

    assert.match(html, /Sin archivados/)
    assert.match(html, /Aquí aparecen los archivados/)
    assert.doesNotMatch(html, /Archivados<\/h2>/)
  })

  it("agrupa las filas bajo su título", () => {
    const html = renderList({
      title: "Eliminados",
      emptyTitle: "Sin eliminados",
      emptyDescription: "Aquí aparecen los eliminados.",
      rows: [createElement("span", { key: "row-1" }, "Una fila")],
    })

    assert.match(html, /Eliminados/)
    assert.match(html, /Una fila/)
    assert.doesNotMatch(html, /Sin eliminados/)
  })
})
