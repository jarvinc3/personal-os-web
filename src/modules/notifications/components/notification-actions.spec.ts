import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildNotificationActions } from "@/src/modules/notifications/components/notification-actions"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"

function notification(isRead: boolean): NotificationRecord {
  return {
    id: "notification-1",
    userId: "user-1",
    type: "finance",
    channel: "IN_APP",
    title: "Cobro próximo",
    body: "Tu suscripción se cobra mañana.",
    data: {},
    isRead,
    scheduledAt: null,
    sentAt: null,
    createdAt: "2026-12-10T12:00:00.000Z",
  }
}

describe("buildNotificationActions", () => {
  it("ofrece Marcar como leída a una notificación sin leer", () => {
    const actions = buildNotificationActions({
      notification: notification(false),
      markingRead: false,
      onMarkRead: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Marcar como leída"]
    )
    assert.equal(actions[0]?.quickAction, true)
  })

  it("deshabilita la acción mientras se marca como leída", () => {
    const actions = buildNotificationActions({
      notification: notification(false),
      markingRead: true,
      onMarkRead: () => {},
    })

    assert.equal(actions[0]?.disabled, true)
  })

  it("no ofrece acciones a una notificación ya leída", () => {
    const actions = buildNotificationActions({
      notification: notification(true),
      markingRead: false,
      onMarkRead: () => {},
    })

    assert.deepEqual(actions, [])
  })
})
