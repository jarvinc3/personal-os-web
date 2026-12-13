import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  NOTIFICATION_MODULE_OPTIONS,
  notificationListParams,
  notificationModuleFilter,
  notificationsForModule,
  notificationsForReadFilter,
} from "./notifications-view.ts"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"

function notification(
  id: string,
  overrides: Partial<NotificationRecord> = {}
): NotificationRecord {
  return {
    id,
    userId: "user-1",
    type: "TEST",
    channel: "IN_APP",
    title: `Aviso ${id}`,
    body: "",
    data: {},
    isRead: false,
    scheduledAt: null,
    sentAt: null,
    createdAt: "2026-11-22T00:00:00.000Z",
    ...overrides,
  }
}

const NOTIFICATIONS = [
  notification("1", { data: { moduleSlug: "finance" } }),
  notification("2", { data: { moduleSlug: "agenda" }, isRead: true }),
  notification("3", { data: { moduleSlug: "finance" }, isRead: true }),
  notification("4", { data: {} }),
]

describe("NOTIFICATION_MODULE_OPTIONS", () => {
  it("ofrece todas las apps, no solo las de la tanda cargada", () => {
    assert.ok(NOTIFICATION_MODULE_OPTIONS.includes("projects"))
    assert.ok(NOTIFICATION_MODULE_OPTIONS.includes("finance"))
  })

  it("mantiene el orden del registro de módulos", () => {
    assert.deepEqual(NOTIFICATION_MODULE_OPTIONS, [
      "finance",
      "agenda",
      "projects",
      "health",
      "keepAwake",
    ])
  })
})

describe("notificationModuleFilter", () => {
  it("keeps the requested module only while it has notifications", () => {
    assert.equal(notificationModuleFilter("finance", ["finance"]), "finance")
    assert.equal(notificationModuleFilter("projects", ["finance"]), null)
    assert.equal(notificationModuleFilter(null, ["finance"]), null)
  })
})

describe("notificationsForModule", () => {
  it("filters by module and keeps everything without a filter", () => {
    assert.deepEqual(
      notificationsForModule(NOTIFICATIONS, "finance").map((item) => item.id),
      ["1", "3"]
    )
    assert.equal(notificationsForModule(NOTIFICATIONS, null).length, 4)
  })
})

describe("notificationsForReadFilter", () => {
  it("filters unread, read or all notifications", () => {
    assert.deepEqual(
      notificationsForReadFilter(NOTIFICATIONS, "unread").map(
        (item) => item.id
      ),
      ["1", "4"]
    )
    assert.deepEqual(
      notificationsForReadFilter(NOTIFICATIONS, "read").map((item) => item.id),
      ["2", "3"]
    )
    assert.equal(notificationsForReadFilter(NOTIFICATIONS, "all").length, 4)
  })
})

describe("notificationListParams", () => {
  it("pide al servidor solo las no leídas en esa pestaña", () => {
    const params = notificationListParams({
      readFilter: "unread",
      cursor: undefined,
    })

    assert.equal(params.get("unreadOnly"), "true")
    assert.equal(params.get("channel"), "IN_APP")
  })

  it("no filtra por leídas donde el contrato no lo permite", () => {
    for (const readFilter of ["all", "read"] as const) {
      const params = notificationListParams({ readFilter, cursor: undefined })

      assert.equal(params.get("unreadOnly"), null)
    }
  })

  it("lleva el cursor de la tanda siguiente", () => {
    const params = notificationListParams({
      readFilter: "all",
      cursor: "aviso-20",
    })

    assert.equal(params.get("cursor"), "aviso-20")
  })
})
