import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement, useEffect } from "react"

import {
  AgentChatLauncherProvider,
  useAgentChatLauncher,
} from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const launchedSuggestions: Array<string | undefined> = []

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

/**
 * El tab bar y el FAB piden abrir el chat antes de que el host de Inteligencia
 * se registre: la petición queda en cola y se dispara al registrar.
 */
function QueueProbe() {
  const { launch, register } = useAgentChatLauncher()

  useEffect(() => {
    launch({ suggestionId: "suggestion-1" })

    const unregisterFirst = register((options) => {
      launchedSuggestions.push(options?.suggestionId)
    })
    const unregisterSecond = register((options) => {
      launchedSuggestions.push(options?.suggestionId ?? "sin sugerencia")
    })

    unregisterFirst()
    unregisterSecond()
  }, [launch, register])

  return createElement("p", null, "lista")
}

/** Ya con el host registrado, abrir va directo al lanzador, sin cola. */
function RegisteredLaunchProbe() {
  const { launch, register } = useAgentChatLauncher()

  useEffect(
    () =>
      register((options) => {
        launchedSuggestions.push(options?.suggestionId ?? "sin sugerencia")
      }),
    [register]
  )

  useEffect(() => {
    launch()
  }, [launch])

  return createElement("p", null, "lista")
}

function OutsideProbe() {
  const { available } = useAgentChatLauncher()

  return createElement("p", null, available ? "disponible" : "apagado")
}

describe("AgentChatLauncherProvider", () => {
  it("entrega al registro la apertura que quedó esperando y suelta su lugar", async () => {
    launchedSuggestions.length = 0

    await dom.render(
      createElement(AgentChatLauncherProvider, null, createElement(QueueProbe))
    )

    assert.deepEqual(launchedSuggestions, ["suggestion-1"])
  })

  it("abre en el acto cuando el host ya está registrado", async () => {
    launchedSuggestions.length = 0

    await dom.render(
      createElement(
        AgentChatLauncherProvider,
        null,
        createElement(RegisteredLaunchProbe)
      )
    )

    assert.deepEqual(launchedSuggestions, ["sin sugerencia"])
  })

  it("deja el chat apagado fuera del shell autenticado", async () => {
    await dom.render(createElement(OutsideProbe))

    assert.equal(dom.container.textContent, "apagado")
  })
})
