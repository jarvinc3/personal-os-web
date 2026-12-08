import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { queryClient } from "@/src/config/query-client"

describe("queryClient", () => {
  it("reintenta una consulta una vez antes de mostrar el error", () => {
    assert.equal(queryClient.getDefaultOptions().queries?.retry, 1)
  })

  it("no reintenta una mutación para no repetir la escritura", () => {
    assert.equal(queryClient.getDefaultOptions().mutations?.retry, 0)
  })

  it("conserva los datos una semana y no recarga al volver a la ventana", () => {
    const queries = queryClient.getDefaultOptions().queries

    assert.equal(queries?.gcTime, 1_000 * 60 * 60 * 24 * 7)
    assert.equal(queries?.staleTime, 1_000 * 30)
    assert.equal(queries?.refetchOnWindowFocus, false)
    assert.equal(queries?.refetchOnReconnect, true)
  })
})
