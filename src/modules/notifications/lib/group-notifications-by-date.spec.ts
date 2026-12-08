import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { groupNotificationsByDate } from "@/src/modules/notifications/lib/group-notifications-by-date"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"

const DAY_MS = 24 * 60 * 60 * 1_000

function isoDaysAgo(days: number, hour = 12): string {
  const date = new Date(Date.now() - days * DAY_MS)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

function buildNotification(
  id: string,
  createdAt: string,
  overrides: Partial<NotificationRecord> = {}
): NotificationRecord {
  return {
    id,
    userId: "user-1",
    type: "IN_APP",
    channel: "IN_APP",
    title: `Aviso ${id}`,
    body: "Cuerpo",
    data: {},
    isRead: false,
    scheduledAt: null,
    sentAt: null,
    createdAt,
    ...overrides,
  }
}

describe("groupNotificationsByDate", () => {
  it("separa hoy y ayer en sus secciones, en ese orden", () => {
    const sections = groupNotificationsByDate(
      [
        buildNotification("ayer", isoDaysAgo(1)),
        buildNotification("hoy", isoDaysAgo(0)),
      ],
      "es-DO"
    )

    assert.deepEqual(
      sections.map((section) => section.title),
      ["Hoy", "Ayer"]
    )
  })

  it("ordena los días anteriores del más nuevo al más viejo", () => {
    const sections = groupNotificationsByDate(
      [
        buildNotification("hace-cuatro", isoDaysAgo(4)),
        buildNotification("hace-dos", isoDaysAgo(2)),
        buildNotification("hace-tres", isoDaysAgo(3)),
      ],
      "es-DO"
    )

    assert.deepEqual(
      sections.map((section) => section.key),
      [
        isoDaysAgo(2).slice(0, 10),
        isoDaysAgo(3).slice(0, 10),
        isoDaysAgo(4).slice(0, 10),
      ]
    )
  })

  it("deja los avisos del mismo día del más nuevo al más viejo", () => {
    const sections = groupNotificationsByDate(
      [
        buildNotification("temprano", isoDaysAgo(0, 8)),
        buildNotification("tarde", isoDaysAgo(0, 20)),
        buildNotification("medio", isoDaysAgo(0, 14)),
      ],
      "es-DO"
    )

    assert.deepEqual(
      sections[0].data.map((notification) => notification.id),
      ["tarde", "medio", "temprano"]
    )
  })

  it("junta en una sola sección los avisos del mismo día", () => {
    const sections = groupNotificationsByDate(
      [
        buildNotification("uno", isoDaysAgo(3)),
        buildNotification("dos", isoDaysAgo(3, 18)),
      ],
      "es-DO"
    )

    assert.equal(sections.length, 1)
    assert.equal(sections[0].data.length, 2)
  })

  it("no inventa secciones sin avisos", () => {
    assert.deepEqual(groupNotificationsByDate([], "es-DO"), [])
  })
})
