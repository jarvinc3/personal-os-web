import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import {
  createSupabaseBrowserClient,
  getSupabaseBrowserClient,
} from "@/src/config/supabase/client"

const ORIGINAL_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const ORIGINAL_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

function restoreEnv() {
  process.env.NEXT_PUBLIC_SUPABASE_URL = ORIGINAL_URL
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = ORIGINAL_KEY
}

afterEach(restoreEnv)

describe("createSupabaseBrowserClient", () => {
  it("falla con un mensaje claro cuando faltan las variables de Supabase", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL

    assert.throws(
      () => createSupabaseBrowserClient(),
      /Faltan variables de entorno de Supabase/
    )
  })
})

describe("getSupabaseBrowserClient", () => {
  it("avisa que el cliente solo existe en el navegador", () => {
    assert.equal(typeof globalThis.window, "undefined")

    assert.throws(
      () => getSupabaseBrowserClient(),
      /solo está disponible en el cliente/
    )
  })
})
