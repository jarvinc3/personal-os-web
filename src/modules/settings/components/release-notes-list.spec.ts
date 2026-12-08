import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { ReleaseNotesEntry } from "@/src/shared/constants/release-notes"

import { ReleaseNotesList } from "./release-notes-list.tsx"

const ENTRIES: readonly ReleaseNotesEntry[] = [
  { version: "0.100.0", highlights: ["Una novedad visible"] },
]

function render(olderCount: number): string {
  return renderToStaticMarkup(
    createElement(ReleaseNotesList, { entries: ENTRIES, olderCount })
  )
}

describe("ReleaseNotesList", () => {
  it("pinta cada versión con sus novedades", () => {
    const html = render(0)

    assert.match(html, /Versión 0\.100\.0/)
    assert.match(html, /Una novedad visible/)
    assert.doesNotMatch(html, /anteriores sin mostrar/)
  })

  it("resume las versiones que no caben", () => {
    assert.match(render(2), /Hay 2 versiones anteriores sin mostrar\./)
  })

  it("habla en singular cuando solo queda una", () => {
    assert.match(render(1), /Hay 1 versión anterior sin mostrar\./)
  })
})
