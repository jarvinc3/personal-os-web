import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils"

import { logApiError, logApiRequest } from "./log-api-error.ts"

type ConsoleName = "debug" | "warn" | "groupCollapsed" | "groupEnd"

/** Libreta de la consola: guarda lo que la libreta del API escribe. */
type ConsoleSpy = {
  lines: string[]
  install: () => void
}

const CONSOLE_NAMES: readonly ConsoleName[] = [
  "debug",
  "warn",
  "groupCollapsed",
  "groupEnd",
]

const originalEnvironment = process.env.NODE_ENV
const installedWindow = (globalThis as { window?: unknown }).window
const installedConsole = CONSOLE_NAMES.map((name) => console[name])

afterEach(() => {
  process.env.NODE_ENV = originalEnvironment
  restoreWindow(installedWindow)
  CONSOLE_NAMES.forEach((name, index) => {
    console[name] = installedConsole[index] as never
  })
})

/** Libreta vacía; `install` la pone como consola de la prueba. */
function createConsoleSpy(): ConsoleSpy {
  const spy: ConsoleSpy = {
    lines: [],
    install: () => {
      for (const name of CONSOLE_NAMES) {
        console[name] = ((...args: unknown[]) => {
          spy.lines.push(`${name}:${args.map(String).join(" ")}`)
        }) as never
      }
    },
  }

  return spy
}

function withDevelopmentEnvironment(browser: boolean): void {
  process.env.NODE_ENV = "development"
  restoreWindow(browser ? {} : undefined)
}

function restoreWindow(window: unknown): void {
  if (window === undefined) {
    delete (globalThis as { window?: unknown }).window
    return
  }
  ;(globalThis as { window?: unknown }).window = window
}

describe("logApiRequest", () => {
  it("no escribe nada fuera de desarrollo", () => {
    const consoleSpy = createConsoleSpy()
    consoleSpy.install()
    process.env.NODE_ENV = "test"

    logApiRequest("/finance/accounts", "req-1")

    assert.deepEqual(consoleSpy.lines, [])
  })

  it("escribe la ruta y el requestId en desarrollo", () => {
    const consoleSpy = createConsoleSpy()
    consoleSpy.install()
    withDevelopmentEnvironment(true)

    logApiRequest("/finance/accounts", "req-1")

    const written = consoleSpy.lines.join(" ")
    assert.match(written, /finance\/accounts/)
    assert.match(written, /req-1/)
  })
})

describe("logApiError", () => {
  it("no escribe nada fuera de desarrollo", () => {
    const consoleSpy = createConsoleSpy()
    consoleSpy.install()
    process.env.NODE_ENV = "test"

    logApiError(new Error("sin red"), "/finance/accounts")

    assert.deepEqual(consoleSpy.lines, [])
  })

  it("presenta el error del API con su código y su requestId", () => {
    const consoleSpy = createConsoleSpy()
    consoleSpy.install()
    withDevelopmentEnvironment(true)

    logApiError(
      new ApiError(409, "Movimiento bloqueado", "TRANSACTION_LOCKED", "req-9"),
      "/finance/transactions"
    )

    const written = consoleSpy.lines.join(" ")
    assert.match(written, /409/)
    assert.match(written, /TRANSACTION_LOCKED/)
    assert.match(written, /req-9/)
  })

  it("presenta un fallo de red con el contexto de la llamada", () => {
    const consoleSpy = createConsoleSpy()
    consoleSpy.install()
    withDevelopmentEnvironment(false)

    logApiError(new Error("sin red"), "/finance/accounts")

    const written = consoleSpy.lines.join(" ")
    assert.match(written, /finance\/accounts · network/)
    assert.match(written, /sin red/)
  })
})
