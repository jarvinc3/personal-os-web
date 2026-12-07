import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { API_ENDPOINTS } from "./api-endpoints.ts"

type EndpointBuilder = (param: string, second?: string) => string

function collectBuilders(
  node: Record<string, unknown>,
  path: string[] = []
): [string, EndpointBuilder][] {
  const builders: [string, EndpointBuilder][] = []
  for (const [key, value] of Object.entries(node)) {
    const nextPath = [...path, key]
    if (typeof value === "function") {
      builders.push([nextPath.join("."), value as EndpointBuilder])
      continue
    }
    if (value && typeof value === "object") {
      builders.push(
        ...collectBuilders(value as Record<string, unknown>, nextPath)
      )
    }
  }
  return builders
}

function collectPaths(
  node: Record<string, unknown>,
  path: string[] = []
): [string, string][] {
  const paths: [string, string][] = []
  for (const [key, value] of Object.entries(node)) {
    const nextPath = [...path, key]
    if (typeof value === "string") {
      paths.push([nextPath.join("."), value])
      continue
    }
    if (value && typeof value === "object") {
      paths.push(...collectPaths(value as Record<string, unknown>, nextPath))
    }
  }
  return paths
}

describe("API_ENDPOINTS", () => {
  it("keeps every static path inside the API root", () => {
    const paths = collectPaths(API_ENDPOINTS)

    assert.ok(paths.length > 70)
    for (const [name, path] of paths) {
      assert.ok(path.startsWith("/"), `${name} debe empezar por /`)
      assert.ok(!path.endsWith("/"), `${name} no debe terminar en /`)
    }
  })

  it("builds the route with the id it receives", () => {
    for (const [name, build] of collectBuilders(API_ENDPOINTS)) {
      assert.ok(build.length >= 1, `${name} recibe al menos un parámetro`)
      const route = build("abc", "def")
      assert.ok(route.startsWith("/"), `${name} debe empezar por /`)
      assert.ok(!route.includes("undefined"), `${name} no debe perder el id`)
      assert.ok(route.includes("abc"), `${name} debe usar el id`)
      assert.notEqual(route, build("otro", "def"), `${name} debe usar el id`)
    }
  })
})
