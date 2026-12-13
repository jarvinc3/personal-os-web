import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client"
import {
  DELETION_TOO_LARGE_CODE,
  PERMANENT_DELETION_DESCRIPTION,
  attemptDeletion,
  deletionPath,
  isDeletionTooLarge,
  permanentDeletionTitle,
} from "@/src/modules/finance/shared/lib/query/permanent-deletion"

const PATH = "/finance/accounts/account-1"

describe("isDeletionTooLarge", () => {
  it("reconoce el 422 con el código del tope de la papelera", () => {
    assert.equal(
      isDeletionTooLarge(new ApiError(422, "no cabe", DELETION_TOO_LARGE_CODE)),
      true
    )
  })

  it("deja pasar otros fallos de borrado", () => {
    assert.equal(
      isDeletionTooLarge(new ApiError(422, "otro", "OTRO_CODIGO")),
      false
    )
    assert.equal(
      isDeletionTooLarge(new ApiError(500, "no cabe", DELETION_TOO_LARGE_CODE)),
      false
    )
    assert.equal(isDeletionTooLarge(new Error("no cabe")), false)
    assert.equal(isDeletionTooLarge(null), false)
  })
})

describe("deletionPath", () => {
  it("deja la ruta igual sin la marca de definitivo", () => {
    assert.equal(deletionPath({ path: PATH }), PATH)
    assert.equal(deletionPath({ path: PATH, permanent: false }), PATH)
  })

  it("pide el borrado sin papelera con la marca", () => {
    assert.equal(
      deletionPath({ path: PATH, permanent: true }),
      "/finance/accounts/account-1?permanent=true"
    )
  })
})

describe("attemptDeletion", () => {
  it("devuelve el registro borrado cuando la papelera lo acepta", async () => {
    const attempts: boolean[] = []
    const attempt = await attemptDeletion({
      permanent: false,
      deleteRecord: async (permanent) => {
        attempts.push(permanent)
        return { id: "account-1" }
      },
    })

    assert.deepEqual(attempt, { kind: "deleted", deleted: { id: "account-1" } })
    assert.deepEqual(attempts, [false])
  })

  it("pide la confirmación definitiva ante el tope de la papelera", async () => {
    const attempt = await attemptDeletion({
      permanent: false,
      deleteRecord: async () => {
        throw new ApiError(422, "no cabe", DELETION_TOO_LARGE_CODE)
      },
    })

    assert.deepEqual(attempt, { kind: "needs-permanent-confirmation" })
  })

  it("avisa sin confirmar cuando el reintento definitivo también falla", async () => {
    const attempts: boolean[] = []
    const error = new ApiError(500, "sin conexión")
    const attempt = await attemptDeletion({
      permanent: true,
      deleteRecord: async (permanent) => {
        attempts.push(permanent)
        throw error
      },
    })

    assert.deepEqual(attempt, { kind: "failed", error })
    assert.deepEqual(attempts, [true])
  })

  it("avisa cualquier otro fallo del primer intento", async () => {
    const error = new ApiError(409, "tiene movimientos")
    const attempt = await attemptDeletion({
      permanent: false,
      deleteRecord: async () => {
        throw error
      },
    })

    assert.deepEqual(attempt, { kind: "failed", error })
  })
})

describe("textos del borrado definitivo", () => {
  it("nombra el registro en el título", () => {
    assert.equal(
      permanentDeletionTitle("Cuenta Viajes"),
      "¿Eliminar “Cuenta Viajes” para siempre?"
    )
  })

  it("explica el límite y que no se podrá restaurar, sin revelar el tope", () => {
    assert.match(PERMANENT_DELETION_DESCRIPTION, /límite de la papelera/)
    assert.match(PERMANENT_DELETION_DESCRIPTION, /no se podrá restaurar/)
    assert.match(PERMANENT_DELETION_DESCRIPTION, /No se eliminó nada todavía/)
    assert.doesNotMatch(PERMANENT_DELETION_DESCRIPTION, /\d/)
  })
})
