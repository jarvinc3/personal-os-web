import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import { resolveApiBaseUrl } from "@/src/config/api-base-url"

const ORIGINAL_API_URL = process.env.NEXT_PUBLIC_API_URL
const ORIGINAL_API_PREFIX = process.env.NEXT_PUBLIC_API_PREFIX

function restoreEnv() {
  if (ORIGINAL_API_URL === undefined) {
    delete process.env.NEXT_PUBLIC_API_URL
  } else {
    process.env.NEXT_PUBLIC_API_URL = ORIGINAL_API_URL
  }

  if (ORIGINAL_API_PREFIX === undefined) {
    delete process.env.NEXT_PUBLIC_API_PREFIX
  } else {
    process.env.NEXT_PUBLIC_API_PREFIX = ORIGINAL_API_PREFIX
  }
}

afterEach(restoreEnv)

describe("resolveApiBaseUrl", () => {
  it("arma la base con el prefijo del API", () => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:3100"
    process.env.NEXT_PUBLIC_API_PREFIX = "api"

    assert.equal(resolveApiBaseUrl(), "http://localhost:3100/api")
  })

  it("deja la base sola cuando no hay prefijo", () => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:3100"
    delete process.env.NEXT_PUBLIC_API_PREFIX

    assert.equal(resolveApiBaseUrl(), "http://localhost:3100")
  })

  it("quita la barra final del prefijo para no duplicarla", () => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.personal-os.test"
    process.env.NEXT_PUBLIC_API_PREFIX = "/api/"

    assert.equal(resolveApiBaseUrl(), "https://api.personal-os.test/api")
  })

  it("falla con un mensaje claro cuando falta la URL del API", () => {
    delete process.env.NEXT_PUBLIC_API_URL

    assert.throws(() => resolveApiBaseUrl(), /NEXT_PUBLIC_API_URL is not set/)
  })
})
