import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  LARGE_SNAPSHOT_BYTES,
  deletedRecordDescription,
  deletedRecordIcon,
  DELETED_TYPE_LABEL,
  restoreSizeNote,
} from "./recycle-bin-records.ts"

const deletedAccount = {
  type: "account" as const,
  id: "account-1",
  label: null,
  logoUrl: null,
  deletedAt: "2026-12-07T12:00:00.000Z",
  sizeBytes: 1024,
}

describe("restoreSizeNote", () => {
  it("avisa cuando la instantánea pasa del límite", () => {
    assert.equal(
      restoreSizeNote(LARGE_SNAPSHOT_BYTES + 1),
      "Muchos datos, restaurar puede tardar"
    )
  })

  it("calla cuando la instantánea está en el límite o por debajo", () => {
    assert.equal(restoreSizeNote(LARGE_SNAPSHOT_BYTES), null)
    assert.equal(restoreSizeNote(0), null)
  })
})

describe("deletedRecordDescription", () => {
  it("nombra el tipo y la fecha del borrado", () => {
    const description = deletedRecordDescription({
      record: deletedAccount,
      locale: "es-DO",
    })

    assert.match(description, /^Cuenta · /)
  })

  it("agrega el aviso de restauración lenta al final", () => {
    const description = deletedRecordDescription({
      record: { ...deletedAccount, sizeBytes: LARGE_SNAPSHOT_BYTES * 2 },
      locale: "es-DO",
    })

    assert.match(description, / · Muchos datos, restaurar puede tardar$/)
  })

  it("nombra el comercio como Comercio", () => {
    const description = deletedRecordDescription({
      record: { ...deletedAccount, type: "merchant" },
      locale: "es-DO",
    })

    assert.match(description, /^Comercio · /)
  })
})

describe("deletedRecordIcon", () => {
  it("pinta el icono genérico del comercio, que no tiene marca", () => {
    assert.equal(DELETED_TYPE_LABEL.merchant, "Comercio")
    assert.notEqual(deletedRecordIcon("merchant"), null)
  })
})
