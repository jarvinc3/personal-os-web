import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils"

import { logApiError, logApiRequest } from "./log-api-error.ts"

type ConsoleName = "debug" | "warn" | "groupCollapsed" | "groupEnd"

type ConsoleCapture = { lines: string[] }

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

/** Guarda lo que la libreta escribe y silencia la consola de la prueba. */
function captureConsole(): ConsoleCapture {
  const capture: ConsoleCapture = { lines: [] }

  for (const name of CONSOLE_NAMES) {
    console[name] = ((...args: unknown[]) => {
      capture.lines.push(`${name}:${args.map(String).join(" ")}`)
    }) as never
  }

  return capture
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
    const capture = captureConsole()
    process.env.NODE_ENV = "test"

    logApiRequest("/finance/accounts", "req-1")

    assert.deepEqual(capture.lines, [])
  })

  it("escribe la ruta y el requestId en desarrollo", () => {
    const capture = captureConsole()
    withDevelopmentEnvironment(true)

    logApiRequest("/finance/accounts", "req-1")

    const written = capture.lines.join(" ")
    assert.match(written, /finance\/accounts/)
    assert.match(written, /req-1/)
  })
})

describe("logApiError", () => {
  it("no escribe nada fuera de desarrollo", () => {
    const capture = captureConsole()
    process.env.NODE_ENV = "test"

    logApiError(new Error("sin red"), "/finance/accounts")

    assert.deepEqual(capture.lines, [])
  })

  it("presenta el error del API con su código y su requestId", () => {
    const capture = captureConsole()
    withDevelopmentEnvironment(true)

    logApiError(
      new ApiError(409, "Movimiento bloqueado", "TRANSACTION_LOCKED", "req-9"),
      "/finance/transactions"
    )

    const written = capture.lines.join(" ")
    assert.match(written, /409/)
    assert.match(written, /TRANSACTION_LOCKED/)
    assert.match(written, /req-9/)
  })

  it("presenta un fallo de red con el contexto de la llamada", () => {
    const capture = captureConsole()
    withDevelopmentEnvironment(false)

    logApiError(new Error("sin red"), "/finance/accounts")

    const written = capture.lines.join(" ")
    assert.match(written, /finance\/accounts · network/)
    assert.match(written, /sin red/)
  })
})
