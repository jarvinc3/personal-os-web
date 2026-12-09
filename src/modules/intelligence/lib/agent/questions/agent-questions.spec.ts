import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  agentQuestionAnswerLabel,
  answerableAgentQuestionId,
  answerAgentChatQuestion,
  readAgentChatQuestion,
  readAgentQuestionAnswer,
} from "./agent-questions.ts"
import type {
  AgentChatQuestion,
  AgentChatUiMessage,
} from "@/src/modules/intelligence/types/agent-chat.types.ts"
import { formatDate } from "@/src/shared/lib/format/date-format.ts"

const ES = "es-DO"

function question(
  overrides: Partial<AgentChatQuestion> = {}
): AgentChatQuestion {
  return {
    id: "question-1",
    prompt: "¿De qué cuenta?",
    field: "accountId",
    kind: "entity",
    entityType: "account",
    options: [
      { value: "account-1", label: "Efectivo" },
      { value: "account-2", label: "Ahorro" },
    ],
    allowFreeText: false,
    status: "PENDING",
    answer: null,
    ...overrides,
  }
}

function assistantWith(
  id: string,
  pending: AgentChatQuestion | null
): AgentChatUiMessage {
  return {
    id,
    role: "assistant",
    content: "",
    status: "done",
    ...(pending ? { question: pending } : {}),
  }
}

function userMessage(id: string): AgentChatUiMessage {
  return { id, role: "user", content: "otra cosa", status: "done" }
}

describe("readAgentChatQuestion", () => {
  it("normaliza la pregunta del contrato", () => {
    const view = readAgentChatQuestion({
      id: "question-1",
      prompt: "¿Cuánto fue?",
      field: "amount",
      kind: "amount",
      allowFreeText: true,
      status: "PENDING",
    })

    assert.deepEqual(view, {
      id: "question-1",
      prompt: "¿Cuánto fue?",
      field: "amount",
      kind: "amount",
      entityType: null,
      options: [],
      allowFreeText: true,
      status: "PENDING",
      answer: null,
    })
  })

  it("conserva la opción de entidad, su respuesta y las opciones", () => {
    const view = readAgentChatQuestion({
      id: "question-2",
      prompt: "¿De qué cuenta salió?",
      field: "accountId",
      kind: "entity",
      entityType: "account",
      options: [{ value: "account-1", label: "Efectivo" }],
      allowFreeText: false,
      status: "ANSWERED",
      answer: "account-1",
    })

    assert.equal(view.entityType, "account")
    assert.equal(view.status, "ANSWERED")
    assert.equal(view.answer, "account-1")
    assert.equal(view.options.length, 1)
  })
})

describe("answerableAgentQuestionId", () => {
  it("devuelve la última pregunta pendiente sin respuesta", () => {
    const messages = [
      userMessage("user-1"),
      assistantWith("assistant-1", question()),
    ]

    assert.equal(answerableAgentQuestionId(messages), "question-1")
  })

  it("no devuelve nada cuando el usuario ya escribió después", () => {
    const messages = [
      userMessage("user-1"),
      assistantWith("assistant-1", question()),
      userMessage("user-2"),
    ]

    assert.equal(answerableAgentQuestionId(messages), null)
  })

  it("no devuelve una pregunta respondida", () => {
    const messages = [
      userMessage("user-1"),
      assistantWith(
        "assistant-1",
        question({ status: "ANSWERED", answer: "account-1" })
      ),
    ]

    assert.equal(answerableAgentQuestionId(messages), null)
  })

  it("entre dos pendientes solo vale la última", () => {
    const messages = [
      assistantWith("assistant-1", question({ id: "question-1" })),
      assistantWith("assistant-2", question({ id: "question-2" })),
    ]

    assert.equal(answerableAgentQuestionId(messages), "question-2")
  })

  it("vuelve a valer la siguiente pendiente después de la última", () => {
    const messages = [
      assistantWith("assistant-1", question({ id: "question-1" })),
      userMessage("user-1"),
      assistantWith("assistant-2", question({ id: "question-2" })),
    ]

    assert.equal(answerableAgentQuestionId(messages), "question-2")
  })

  it("no devuelve nada cuando no hay preguntas", () => {
    assert.equal(answerableAgentQuestionId([]), null)
  })
})

describe("answerAgentChatQuestion", () => {
  it("marca respondida solo la pregunta que se contestó", () => {
    const messages = [
      assistantWith("assistant-1", question({ id: "question-1" })),
      assistantWith("assistant-2", question({ id: "question-2" })),
    ]

    const answered = answerAgentChatQuestion({
      messages,
      questionId: "question-2",
      answer: "account-2",
    })

    assert.equal(answered[0]?.question?.status, "PENDING")
    assert.equal(answered[1]?.question?.status, "ANSWERED")
    assert.equal(answered[1]?.question?.answer, "account-2")
  })

  it("deja intacto un mensaje sin pregunta", () => {
    const messages = [userMessage("user-1")]

    assert.deepEqual(
      answerAgentChatQuestion({
        messages,
        questionId: "question-1",
        answer: "x",
      }),
      messages
    )
  })
})

describe("agentQuestionAnswerLabel", () => {
  it("lee la opción elegida por su etiqueta", () => {
    assert.equal(
      agentQuestionAnswerLabel(
        question({ status: "ANSWERED", answer: "account-2" })
      ),
      "Ahorro"
    )
  })

  it("devuelve el texto libre tal cual", () => {
    assert.equal(
      agentQuestionAnswerLabel(
        question({
          kind: "text",
          options: [],
          allowFreeText: true,
          status: "ANSWERED",
          answer: "Con la tarjeta",
        })
      ),
      "Con la tarjeta"
    )
  })

  it("no inventa una respuesta que no existe", () => {
    assert.equal(agentQuestionAnswerLabel(question()), null)
  })
})

describe("readAgentQuestionAnswer", () => {
  it("acepta una de las opciones", () => {
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: question(),
        value: "account-1",
        locale: ES,
      }),
      { ok: true, answer: "account-1" }
    )
  })

  it("rechaza un valor que no es de las opciones", () => {
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: question(),
        value: "mi cuenta",
        locale: ES,
      }),
      { ok: false, error: "Elige una de las opciones." }
    )
  })

  it("pide la respuesta cuando viene vacía", () => {
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: question({
          kind: "amount",
          options: [],
          allowFreeText: true,
        }),
        value: "  ",
        locale: ES,
      }),
      { ok: false, error: "Escribe el monto." }
    )
  })

  it("valida el monto con las reglas del libro", () => {
    const amountQuestion = question({
      kind: "amount",
      entityType: null,
      options: [],
      allowFreeText: true,
    })

    assert.deepEqual(
      readAgentQuestionAnswer({
        question: amountQuestion,
        value: "1500.50",
        locale: ES,
      }),
      { ok: true, answer: "1500.50" }
    )
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: amountQuestion,
        value: "0",
        locale: ES,
      }),
      { ok: false, error: "Monto mayor que cero" }
    )
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: amountQuestion,
        value: "5,000",
        locale: ES,
      }),
      { ok: false, error: "Monto con dos decimales como máximo" }
    )
  })

  it("valida la fecha y la devuelve para leer", () => {
    const dateQuestion = question({
      kind: "date",
      entityType: null,
      options: [],
      allowFreeText: true,
    })

    assert.deepEqual(
      readAgentQuestionAnswer({
        question: dateQuestion,
        value: "2026-12-04",
        locale: ES,
      }),
      { ok: true, answer: formatDate("2026-12-04", ES) }
    )
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: dateQuestion,
        value: "el viernes",
        locale: ES,
      }),
      { ok: false, error: "Elige una fecha." }
    )
  })

  it("acepta el texto libre de una pregunta con opciones", () => {
    assert.deepEqual(
      readAgentQuestionAnswer({
        question: question({ kind: "choice", allowFreeText: true }),
        value: "  Otra cosa  ",
        locale: ES,
      }),
      { ok: true, answer: "Otra cosa" }
    )
  })
})
