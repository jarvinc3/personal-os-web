import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { readTabMemory, writeTabMemory } from "./tab-memory.ts"

type TabStorage = Pick<Storage, "getItem" | "setItem">

function installSessionStorage(storage: TabStorage): void {
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    writable: true,
    value: storage,
  })
}

function createSessionStorage(): TabStorage {
  const entries = new Map<string, string>()
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => {
      entries.set(key, value)
    },
  }
}

function createBrokenStorage(): TabStorage {
  const failure = () => {
    throw new Error("sessionStorage bloqueado")
  }
  return { getItem: failure, setItem: failure }
}

describe("tab-memory", () => {
  it("keeps the tab per route and key", () => {
    installSessionStorage(createSessionStorage())
    writeTabMemory({
      pathname: "/finance/planning",
      persistKey: "tab",
      value: "loans",
    })

    assert.equal(
      readTabMemory({ pathname: "/finance/planning", persistKey: "tab" }),
      "loans"
    )
    assert.equal(
      readTabMemory({ pathname: "/finance/planning", persistKey: "picker" }),
      null
    )
    assert.equal(
      readTabMemory({ pathname: "/finance", persistKey: "tab" }),
      null
    )
  })

  it("returns null when the storage rejects the read", () => {
    installSessionStorage(createBrokenStorage())

    assert.equal(
      readTabMemory({ pathname: "/finance", persistKey: "tab" }),
      null
    )
  })

  it("does not throw when the storage rejects the write", () => {
    installSessionStorage(createBrokenStorage())

    assert.doesNotThrow(() => {
      writeTabMemory({
        pathname: "/finance",
        persistKey: "tab",
        value: "loans",
      })
    })
  })
})
