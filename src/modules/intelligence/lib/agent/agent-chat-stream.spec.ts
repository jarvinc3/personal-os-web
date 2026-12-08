import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  AgentStreamError,
  readAgentStream,
  readSseData,
  splitSseBlocks,
} from "./agent-chat-stream.ts"
import type { AgentStreamEvent } from "../../types/agent-chat.types.ts"

function streamFrom(chunks: readonly string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk))
      }
      controller.close()
    },
  })
}

const done = {
  type: "done",
  conversationId: "c-1",
  answer: "Gastaste RD$1,250.",
  provider: "Groq",
  model: "model-1",
  actions: [],
} as const

describe("SSE helpers", () => {
  it("keeps an incomplete block for the next chunk", () => {
    assert.deepEqual(
      splitSseBlocks('event: chunk\ndata: {"type":"chunk"}\n\nevent: chu'),
      {
        blocks: ['event: chunk\ndata: {"type":"chunk"}'],
        rest: "event: chu",
      }
    )
  })

  it("normalizes CRLF and joins multiple data lines", () => {
    const { blocks } = splitSseBlocks(
      'event: chunk\r\ndata: {"type":\r\ndata: "chunk"}\r\n\r\n'
    )
    assert.equal(readSseData(blocks[0]), '{"type":\n"chunk"}')
  })

  it("returns null for a block without data lines", () => {
    assert.equal(readSseData("event: ping"), null)
    assert.equal(readSseData("data:"), null)
  })
})

describe("readAgentStream", () => {
  it("reads events split across chunks and returns the done answer", async () => {
    const events: AgentStreamEvent[] = []
    const answer = await readAgentStream({
      body: streamFrom([
        'event: start\ndata: {"type":"start","conversationId":"c-1"}\n\n',
        'event: chunk\ndata: {"type":"chunk","content":"Hola"}\n',
        "\nevent: done\ndata: ",
        JSON.stringify(done) + "\n\n",
      ]),
      onEvent: (event) => events.push(event),
    })

    assert.equal(answer.answer, "Gastaste RD$1,250.")
    assert.deepEqual(
      events.map((event) => event.type),
      ["start", "chunk", "done"]
    )
  })

  it("throws the error event message with its code", async () => {
    await assert.rejects(
      readAgentStream({
        body: streamFrom([
          'event: error\ndata: {"type":"error","message":"Falló el modelo","code":"PROVIDER_COOLDOWN"}\n\n',
        ]),
        onEvent: () => undefined,
      }),
      (error: unknown) => {
        assert.ok(error instanceof AgentStreamError)
        assert.equal(error.message, "Falló el modelo")
        assert.equal(error.code, "PROVIDER_COOLDOWN")
        return true
      }
    )
  })

  it("fails with STREAM_INCOMPLETE when the stream ends without done", async () => {
    await assert.rejects(
      readAgentStream({
        body: streamFrom([
          'event: chunk\ndata: {"type":"chunk","content":"Hola"}\n\n',
        ]),
        onEvent: () => undefined,
      }),
      (error: unknown) => {
        assert.ok(error instanceof AgentStreamError)
        assert.equal(error.code, "STREAM_INCOMPLETE")
        assert.equal(error.retryable, true)
        return true
      }
    )
  })

  it("resuelve el último bloque aunque el stream no lo separe al final", async () => {
    const answer = await readAgentStream({
      body: streamFrom([`event: done\ndata: ${JSON.stringify(done)}`]),
      onEvent: () => undefined,
    })

    assert.equal(answer.model, "model-1")
  })

  it("salta los bloques que no traen datos", async () => {
    const answer = await readAgentStream({
      body: streamFrom([
        "event: ping\n\n",
        `event: done\ndata: ${JSON.stringify(done)}\n\n`,
      ]),
      onEvent: () => undefined,
    })

    assert.equal(answer.conversationId, "c-1")
  })

  it("usa el código por defecto cuando el evento de error no lo trae", async () => {
    await assert.rejects(
      readAgentStream({
        body: streamFrom([
          'event: error\ndata: {"type":"error","message":"Falló el agente"}\n\n',
        ]),
        onEvent: () => undefined,
      }),
      (error: unknown) => {
        assert.ok(error instanceof AgentStreamError)
        assert.equal(error.code, "STREAM_EVENT_ERROR")
        assert.equal(error.cause, undefined)
        return true
      }
    )
  })

  it("rechaza un evento que no es JSON y lo deja reintentar", async () => {
    await assert.rejects(
      readAgentStream({
        body: streamFrom(["event: chunk\ndata: {roto\n\n"]),
        onEvent: () => undefined,
      }),
      (error: unknown) => {
        assert.ok(error instanceof AgentStreamError)
        assert.equal(error.code, "STREAM_INVALID_EVENT")
        assert.equal(error.retryable, true)
        assert.ok(error.cause instanceof SyntaxError)
        return true
      }
    )
  })

  it("rechaza un evento que no es un objeto con tipo", async () => {
    const taglessPayloads = ['"nada"', "null", "[]", '{"sinTipo":1}']

    for (const payload of taglessPayloads) {
      await assert.rejects(
        readAgentStream({
          body: streamFrom([`event: chunk\ndata: ${payload}\n\n`]),
          onEvent: () => undefined,
        }),
        (error: unknown) => {
          assert.ok(error instanceof AgentStreamError)
          assert.equal(error.code, "STREAM_INVALID_EVENT")
          return true
        },
        `Esperaba un rechazo para ${payload}`
      )
    }
  })

  it("corta con AbortError si la señal ya venía cancelada", async () => {
    const controller = new AbortController()
    controller.abort()

    await assert.rejects(
      readAgentStream({
        body: streamFrom([`event: done\ndata: ${JSON.stringify(done)}\n\n`]),
        signal: controller.signal,
        onEvent: () => undefined,
      }),
      (error: unknown) => {
        assert.equal((error as Error).name, "AbortError")
        return true
      }
    )
  })
})
