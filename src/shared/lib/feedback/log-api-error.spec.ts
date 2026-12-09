import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils"

import { logApiError, logApiRequest } from "./log-api-error.ts"

type ConsoleName = "debug" | "warn" | "groupCollapsed" | "groupEnd"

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

/** Sustituye la consola de la prueba y deja lo que la libreta escriba en `lines`. */
function recordConsoleInto(lines: string[]): void {
  for (const name of CONSOLE_NAMES) {
    console[name] = ((...args: unknown[]) => {
      lines.push(`${name}:${args.map(String).join(" ")}`)
    }) as never
  }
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
    const lines: string[] = []
    recordConsoleInto(lines)
    process.env.NODE_ENV = "test"

    logApiRequest("/finance/accounts", "req-1")

    assert.deepEqual(lines, [])
  })

  it("escribe la ruta y el requestId en desarrollo", () => {
    const lines: string[] = []
    recordConsoleInto(lines)
    withDevelopmentEnvironment(true)

    logApiRequest("/finance/accounts", "req-1")

    const written = lines.join(" ")
    assert.match(written, /finance\/accounts/)
    assert.match(written, /req-1/)
  })
})

describe("logApiError", () => {
  it("no escribe nada fuera de desarrollo", () => {
    const lines: string[] = []
    recordConsoleInto(lines)
    process.env.NODE_ENV = "test"

    logApiError(new Error("sin red"), "/finance/accounts")

    assert.deepEqual(lines, [])
  })

  it("presenta el error del API con su código y su requestId", () => {
    const lines: string[] = []
    recordConsoleInto(lines)
    withDevelopmentEnvironment(true)

    logApiError(
      new ApiError(409, "Movimiento bloqueado", "TRANSACTION_LOCKED", "req-9"),
      "/finance/transactions"
    )

    const written = lines.join(" ")
    assert.match(written, /409/)
    assert.match(written, /TRANSACTION_LOCKED/)
    assert.match(written, /req-9/)
  })

  it("presenta un fallo de red con el contexto de la llamada", () => {
    const lines: string[] = []
    recordConsoleInto(lines)
    withDevelopmentEnvironment(false)

    logApiError(new Error("sin red"), "/finance/accounts")

    const written = lines.join(" ")
    assert.match(written, /finance\/accounts · network/)
    assert.match(written, /sin red/)
  })
})
