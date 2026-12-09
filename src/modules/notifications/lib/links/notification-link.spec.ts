import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { NotificationRecord } from "../types/notification.types.ts"
import {
  AGENT_PROPOSAL_NOTIFICATION_TYPE,
  notificationHref,
} from "./notification-link.ts"

const ACTION_ID = "00000000-0000-4000-8000-000000000010"
const TRANSACTION_ID = "00000000-0000-4000-8000-000000000020"

function notification(
  overrides: Partial<NotificationRecord> = {}
): NotificationRecord {
  return {
    id: "notification-1",
    userId: "user-1",
    type: "FINANCE_TRANSACTION_IMPORTED",
    channel: "IN_APP",
    title: "Movimiento",
    body: "Se importó un movimiento",
    data: {},
    isRead: false,
    scheduledAt: null,
    sentAt: null,
    createdAt: "2026-12-08T00:00:00.000Z",
    ...overrides,
  }
}

describe("notificationHref", () => {
  it("abre el chat del agente con la propuesta de la notificación", () => {
    const href = notificationHref({
      notification: notification({
        type: AGENT_PROPOSAL_NOTIFICATION_TYPE,
        data: { actionId: ACTION_ID },
      }),
      pathname: "/notifications",
    })

    assert.equal(href, `/notifications?sheet=agent-chat&action=${ACTION_ID}`)
  })

  it("lleva un movimiento importado a su transacción", () => {
    const href = notificationHref({
      notification: notification({ data: { transactionId: TRANSACTION_ID } }),
      pathname: "/notifications",
    })

    assert.equal(href, `/finance/transactions/${TRANSACTION_ID}`)
  })

  it("no navega cuando la notificación no trae destino", () => {
    assert.equal(
      notificationHref({ notification: notification(), pathname: "/home" }),
      undefined
    )
  })

  it("ignora un actionId fuera de una propuesta del agente", () => {
    const href = notificationHref({
      notification: notification({ data: { actionId: ACTION_ID } }),
      pathname: "/home",
    })

    assert.equal(href, undefined)
  })

  it("ignora un actionId vacío o de otro tipo", () => {
    const empty = notificationHref({
      notification: notification({
        type: AGENT_PROPOSAL_NOTIFICATION_TYPE,
        data: { actionId: "   " },
      }),
      pathname: "/notifications",
    })
    const wrongType = notificationHref({
      notification: notification({
        type: AGENT_PROPOSAL_NOTIFICATION_TYPE,
        data: { actionId: 42 },
      }),
      pathname: "/notifications",
    })

    assert.equal(empty, undefined)
    assert.equal(wrongType, undefined)
  })
})
