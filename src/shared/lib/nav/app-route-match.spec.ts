import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { describe, it } from "node:test"

import { isKnownAppPath } from "./app-route-match.ts"

const APP_DIRECTORY = join(process.cwd(), "app", "(app)")
/** Un identificador cualquiera: cualquier segmento sirve en una ruta propia. */
const ANY_ID = "abc123"

function pageRoutes(directory: string, routes: string[]): string[] {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      pageRoutes(path, routes)
      continue
    }
    if (entry.name === "page.tsx") {
      routes.push(routeOf(directory))
    }
  }
  return routes
}

function routeOf(directory: string): string {
  const segments = relative(APP_DIRECTORY, directory)
    .split(sep)
    .filter(Boolean)
    .map((segment) => (segment.startsWith("[") ? ANY_ID : segment))

  return `/${segments.join("/")}`
}

describe("isKnownAppPath", () => {
  it("reconoce cada pantalla que existe en app/(app)", () => {
    const routes = pageRoutes(APP_DIRECTORY, [])

    assert.ok(routes.length > 0)
    for (const route of routes) {
      assert.equal(isKnownAppPath(route), true, `${route} queda fuera`)
    }
  })

  it("acepta el identificador de una vista de detalle y su query", () => {
    assert.equal(isKnownAppPath("/finance/transactions"), true)
    assert.equal(isKnownAppPath("/finance/transactions/abc123"), true)
    assert.equal(isKnownAppPath("/finance/transactions/abc123?tab=all"), true)
    assert.equal(isKnownAppPath("/home"), true)
    assert.equal(isKnownAppPath("/home/"), true)
  })

  it("rechaza una vista que ya no existe", () => {
    assert.equal(isKnownAppPath("/settings/no-existe"), false)
    assert.equal(isKnownAppPath("/finance/no-existe/abc"), false)
    assert.equal(isKnownAppPath("/ruta-inventada"), false)
    assert.equal(isKnownAppPath("/finance/transactions/abc123/extra"), false)
  })
})
