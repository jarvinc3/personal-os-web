import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  MODEL_NOT_RECORDED_LABEL,
  modelLabel,
} from "@/src/modules/intelligence/lib/shared/model-label"

describe("modelLabel", () => {
  it("pinta el modelo con su proveedor cuando el back lo registró", () => {
    assert.equal(
      modelLabel({ provider: "Groq", model: "qwen/qwen3.8-27b" }),
      "qwen/qwen3.8-27b · Groq"
    )
  })

  it("deja solo el modelo cuando no hay proveedor", () => {
    assert.equal(
      modelLabel({ provider: null, model: "qwen/qwen3.8-27b" }),
      "qwen/qwen3.8-27b"
    )
  })

  it("no inventa un modelo cuando falta", () => {
    assert.equal(
      modelLabel({ provider: "Groq", model: null }),
      MODEL_NOT_RECORDED_LABEL
    )
    assert.equal(
      modelLabel({ provider: null, model: "   " }),
      MODEL_NOT_RECORDED_LABEL
    )
  })
})
