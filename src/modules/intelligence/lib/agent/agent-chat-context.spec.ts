import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"

import {
  agentContextLabel,
  agentContextViewLabel,
  agentInvocationContextKey,
  agentInvocationContextView,
  buildAgentInvocationContext,
  decodeAgentContext,
  encodeAgentContext,
} from "./agent-chat-context.ts"

const TRANSACTION_ID = "00000000-0000-4000-8000-000000000001"
const ACCOUNT_ID = "00000000-0000-4000-8000-000000000002"
const INSTITUTION_ID = "00000000-0000-4000-8000-000000000003"

function params(query = "") {
  return new URLSearchParams(query)
}

const CONTRACT_PATH = "openapi/swagger-spec.json"

/** Enum que el back publica y valida, leído del contrato versionado. */
function contractEntityTypes(): string[] {
  const contract = JSON.parse(readFileSync(CONTRACT_PATH, "utf8")) as {
    components: {
      schemas: {
        AiInvocationEntityRefDto: {
          properties: { type: { enum: string[] } }
        }
      }
    }
  }

  return contract.components.schemas.AiInvocationEntityRefDto.properties.type
    .enum
}

/** Entidades que la web puede armar hoy, por ruta y por hoja. */
function producedEntityTypes(): string[] {
  const routes = [
    `/finance/transactions/${TRANSACTION_ID}`,
    `/finance/institutions/${INSTITUTION_ID}`,
    `/finance/institutions/${INSTITUTION_ID}/accounts/${ACCOUNT_ID}`,
    `/finance/institutions/${INSTITUTION_ID}/cards/${ACCOUNT_ID}`,
  ]
  const sheets = ["institution-options-sheet", "transaction-options-sheet"]

  return [
    ...routes.map(
      (pathname) =>
        buildAgentInvocationContext({ pathname, searchParams: params() })
          .entityRef?.type
    ),
    ...sheets.map(
      (sheet) =>
        buildAgentInvocationContext({
          pathname: "/finance/institutions",
          searchParams: params(`sheet=${sheet}&sheetId=${INSTITUTION_ID}`),
        }).entityRef?.type
    ),
  ].filter((type): type is string => Boolean(type))
}

describe("contexto de entidad aceptado por el contrato", () => {
  it("todo tipo que arma la web existe en AiInvocationEntityRefDto", () => {
    const accepted = contractEntityTypes()
    const produced = producedEntityTypes()

    assert.ok(produced.includes("institution"))
    for (const type of produced) {
      assert.ok(accepted.includes(type), `El contrato no acepta ${type}`)
    }
  })
})

describe("buildAgentInvocationContext", () => {
  it("reads the route, sheet and filters without internal params", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/planning",
      searchParams: params(
        "sheet=budget-sheet&sheetId=b-1&month=2026-11&tag=a&tag=b"
      ),
    })

    assert.deepEqual(context, {
      route: "/finance/planning",
      sheet: "budget-sheet",
      filters: { month: "2026-11", tag: ["a", "b"] },
    })
  })

  it("acumula cada valor repetido del mismo filtro", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/planning",
      searchParams: params("tag=a&tag=b&tag=c"),
    })

    assert.deepEqual(context.filters, { tag: ["a", "b", "c"] })
  })

  it("uses the tab as the view when there is no sheet", () => {
    const context = buildAgentInvocationContext({
      pathname: "/intelligence",
      searchParams: params("tab=review&status=PENDING"),
    })

    assert.deepEqual(context, {
      route: "/intelligence",
      view: "review",
      filters: { status: "PENDING" },
    })
  })

  it("reads the selected finance entity from a detail route", () => {
    const context = buildAgentInvocationContext({
      pathname: `/finance/transactions/${TRANSACTION_ID}`,
      searchParams: params("sheet=transaction-options-sheet"),
    })

    assert.deepEqual(context.entityRef, {
      type: "transaction",
      id: TRANSACTION_ID,
    })
  })

  it("reads the entity of a record sheet over a list", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/transactions",
      searchParams: params(
        `sheet=transaction-options-sheet&sheetId=${TRANSACTION_ID}`
      ),
    })

    assert.deepEqual(context.entityRef, {
      type: "transaction",
      id: TRANSACTION_ID,
    })
  })

  it("reads an account or card inside an institution route", () => {
    const account = buildAgentInvocationContext({
      pathname: `/finance/institutions/${INSTITUTION_ID}/accounts/${ACCOUNT_ID}`,
      searchParams: params(),
    })
    const card = buildAgentInvocationContext({
      pathname: `/finance/institutions/${INSTITUTION_ID}/cards/${ACCOUNT_ID}`,
      searchParams: params(),
    })

    assert.equal(account.entityRef?.type, "account")
    assert.equal(card.entityRef?.type, "card")
  })

  it("reads the entity of every finance detail route", () => {
    const routes = [
      { section: "transactions", type: "transaction" },
      { section: "institutions", type: "institution" },
      { section: "cash", type: "account" },
      { section: "loans", type: "loan" },
      { section: "budgets", type: "budget" },
      { section: "savings-goals", type: "savings_goal" },
      { section: "receivables", type: "receivable" },
      { section: "subscriptions", type: "subscription" },
      { section: "merchants", type: "merchant" },
    ] as const

    for (const route of routes) {
      const context = buildAgentInvocationContext({
        pathname: `/finance/${route.section}/${TRANSACTION_ID}`,
        searchParams: params(),
      })

      assert.equal(context.entityRef?.type, route.type, route.section)
    }
  })

  it("does not invent an entity on the subscriptions calendar", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/subscriptions/calendar",
      searchParams: params(),
    })

    assert.equal(context.entityRef, undefined)
  })

  it("does not invent an entity for a create route", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/transactions/new",
      searchParams: params(),
    })

    assert.equal(context.entityRef, undefined)
  })

  it("does not invent an entity when the sheet arrives without an id", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/transactions",
      searchParams: params("sheet=transaction-options-sheet"),
    })

    assert.equal(context.entityRef, undefined)
  })

  it("does not invent an entity for a sheet that holds no record", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/transactions",
      searchParams: params(`sheet=lista-sheet&sheetId=${TRANSACTION_ID}`),
    })

    assert.equal(context.entityRef, undefined)
  })

  it("leaves the chat sheet out of the context", () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/transactions",
      searchParams: params("sheet=agent-chat"),
    })

    assert.deepEqual(context, { route: "/finance/transactions" })
  })

  it("reads an empty pathname as the home route", () => {
    const context = buildAgentInvocationContext({
      pathname: "",
      searchParams: params(),
    })

    assert.equal(context.route, "/")
  })

  it("drops filters when the context would be too long", () => {
    const longValue = "x".repeat(2500)
    const context = buildAgentInvocationContext({
      pathname: "/finance/transactions",
      searchParams: params(`description=${longValue}`),
    })

    assert.equal(context.filters, undefined)
    assert.equal(context.route, "/finance/transactions")
  })
})

describe("agent context encoding", () => {
  it("round-trips the context through the URL-safe value", () => {
    const context = buildAgentInvocationContext({
      pathname: `/finance/transactions/${TRANSACTION_ID}`,
      searchParams: params("month=2026-11"),
    })

    assert.deepEqual(decodeAgentContext(encodeAgentContext(context)), context)
  })

  it("returns null when the value is missing", () => {
    assert.equal(decodeAgentContext(null), null)
    assert.equal(decodeAgentContext(undefined), null)
    assert.equal(decodeAgentContext(""), null)
  })

  it("returns null for a value that is not a context", () => {
    assert.equal(decodeAgentContext("no-es-base64"), null)
    assert.equal(decodeAgentContext(encodeAgentContext({} as never)), null)
  })

  it("fails with context when the decoder breaks for another reason", () => {
    const installedAtob = globalThis.atob
    globalThis.atob = () => {
      throw new TypeError("sin decodificador")
    }

    try {
      assert.throws(
        () => decodeAgentContext("cualquier-cosa"),
        /No se pudo leer el contexto del agente/
      )
    } finally {
      globalThis.atob = installedAtob
    }
  })

  it("labels finance and app routes for the header chip", () => {
    assert.equal(
      agentContextLabel({ route: "/finance/planning" }),
      "Finanzas · Planificación"
    )
    assert.equal(agentContextLabel({ route: "/finance" }), "Finanzas")
    assert.equal(agentContextLabel({ route: "/home" }), "Inicio")
    assert.equal(agentContextLabel(null), "Sin contexto")
  })

  it("falls back to the raw route when no label matches", () => {
    assert.equal(agentContextLabel({ route: "/desconocida" }), "/desconocida")
  })
})

describe("agentInvocationContextKey", () => {
  /** Valores fijados por `budget-chat.md` en el back y por su prueba. */
  const CONTRACT_KEY = {
    planning:
      "9d832c85c2825db725c3fdc4e57acae1f8566cfec554b69adffbc30d230f4d71",
    withEntity:
      "139106c6490bc4badd3e0d106ea12f1ead754e35a4cc2d3f73a9647de708b8ed",
  }

  it("reproduce los dos hashes del contrato", async () => {
    assert.equal(
      await agentInvocationContextKey({
        route: "/finance/planning",
        view: "planning",
      }),
      CONTRACT_KEY.planning
    )
    assert.equal(
      await agentInvocationContextKey({
        route: "/finance/planning",
        view: "planning",
        entityRef: {
          type: "budget",
          id: "0f5a1b0c-3c9c-4c58-b0e6-9c4b1e2a7d10",
        },
      }),
      CONTRACT_KEY.withEntity
    )
  })

  it("retoma la misma conversación cuando cambian los filtros", async () => {
    const november = await agentInvocationContextKey({
      route: "/finance/planning",
      view: "planning",
      filters: { month: "2026-11" },
    })
    const december = await agentInvocationContextKey({
      route: "/finance/planning",
      view: "planning",
      filters: { month: "2026-12", q: "café" },
    })

    assert.equal(november, CONTRACT_KEY.planning)
    assert.equal(december, CONTRACT_KEY.planning)
  })

  it("usa la misma vista que se envía al crear la conversación", async () => {
    const context = buildAgentInvocationContext({
      pathname: "/finance/planning",
      searchParams: params("tab=planning&month=2026-11"),
    })

    assert.equal(
      await agentInvocationContextKey(context),
      CONTRACT_KEY.planning
    )
  })

  it("trata la entidad en mayúsculas como la misma vista", async () => {
    const lower = await agentInvocationContextKey({
      route: "/finance/planning",
      entityRef: { type: "budget", id: "abcdef" },
    })
    const upper = await agentInvocationContextKey({
      route: "/finance/planning",
      entityRef: { type: "budget", id: "ABCDEF" },
    })

    assert.equal(lower, upper)
  })
})

describe("agentInvocationContextView", () => {
  it("deja ruta, vista o hoja y entidad, sin filtros", () => {
    assert.deepEqual(
      agentInvocationContextView({
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
        entityRef: { type: "transaction", id: TRANSACTION_ID },
        filters: { month: "2026-11" },
      }),
      {
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
        entityRef: { type: "transaction", id: TRANSACTION_ID },
      }
    )
  })

  it("omite las claves que no existen", () => {
    assert.deepEqual(agentInvocationContextView({ route: "/home" }), {
      route: "/home",
    })
  })
})

describe("agentContextViewLabel", () => {
  it("keeps the short view name for the discard copy", () => {
    assert.equal(
      agentContextViewLabel({ route: "/finance/planning" }),
      "Planificación"
    )
    assert.equal(
      agentContextViewLabel({
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
      }),
      "Movimientos"
    )
  })

  it("falls back when there is no context", () => {
    assert.equal(agentContextViewLabel(null), "Sin contexto")
  })
})
