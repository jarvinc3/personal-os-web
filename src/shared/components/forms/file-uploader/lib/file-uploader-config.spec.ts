import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  DEFAULT_MAX_SIZE_MB,
  isSingleVariant,
  resolveFileUploaderConfig,
} from "./file-uploader-config.ts"

describe("resolveFileUploaderConfig", () => {
  it("da a cada variante su tipo y su límite", () => {
    assert.deepEqual(resolveFileUploaderConfig({ variant: "avatar" }).accept, [
      "image/*",
    ])
    assert.equal(
      resolveFileUploaderConfig({ variant: "multi-image" }).maxFiles,
      10
    )
    assert.equal(resolveFileUploaderConfig({ variant: "files" }).maxFiles, 20)
    assert.deepEqual(resolveFileUploaderConfig({ variant: "files" }).accept, [])
  })

  it("deja un solo archivo en las variantes de uno", () => {
    const config = resolveFileUploaderConfig({ variant: "avatar", maxFiles: 8 })

    assert.equal(config.maxFiles, 1)
    assert.equal(config.isSingle, true)
    assert.equal(config.isMultiple, false)
  })

  it("respeta lo que pasa quien lo usa", () => {
    const config = resolveFileUploaderConfig({
      variant: "files",
      accept: ["application/pdf"],
      maxFiles: 3,
      maxSizeMB: 1,
    })

    assert.deepEqual(config.accept, ["application/pdf"])
    assert.equal(config.maxFiles, 3)
    assert.equal(config.maxSizeBytes, 1024 * 1024)
    assert.equal(config.isMultiple, true)
  })

  it("usa 10 MB por defecto", () => {
    const config = resolveFileUploaderConfig({ variant: "files" })

    assert.equal(config.maxSizeBytes, DEFAULT_MAX_SIZE_MB * 1024 * 1024)
  })
})

describe("isSingleVariant", () => {
  it("solo avatar y single-image muestran un archivo", () => {
    assert.equal(isSingleVariant("avatar"), true)
    assert.equal(isSingleVariant("single-image"), true)
    assert.equal(isSingleVariant("multi-image"), false)
    assert.equal(isSingleVariant("files"), false)
  })
})
