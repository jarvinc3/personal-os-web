import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildCreateCategoryBody,
  buildUpdateCategoryBody,
} from "./category-payloads.ts"

const category = { name: "Comida", type: "EXPENSE" as const }

describe("buildCreateCategoryBody", () => {
  it("keeps the color and the parent when the form filled them", () => {
    assert.deepEqual(
      buildCreateCategoryBody({
        ...category,
        color: " #AA0000 ",
        parentId: "cat-1",
      }),
      {
        ok: true,
        body: {
          name: "Comida",
          type: "EXPENSE",
          color: "#AA0000",
          parentId: "cat-1",
        },
      }
    )
  })

  it("rejects a category without a name", () => {
    assert.deepEqual(buildCreateCategoryBody({ ...category, name: "  " }), {
      ok: false,
      error: "Nombre obligatorio",
    })
  })
})

describe("buildUpdateCategoryBody", () => {
  it("sends the color that the edit kept", () => {
    const built = buildUpdateCategoryBody({
      ...category,
      color: "#00AA00",
      persistedParentId: "cat-1",
    })
    assert.equal(built.ok, true)
    if (!built.ok) {
      return
    }
    assert.equal(built.body.color, "#00AA00")
  })

  it("returns the create error instead of building a half body", () => {
    assert.deepEqual(
      buildUpdateCategoryBody({
        ...category,
        name: "",
        persistedParentId: null,
      }),
      { ok: false, error: "Nombre obligatorio" }
    )
  })
})
