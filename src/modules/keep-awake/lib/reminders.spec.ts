import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  DEFAULT_REMINDER,
  isReminderDue,
  markReminderFired,
  parseReminder,
  reminderDateKey,
  toggleReminderDay,
} from "./reminders.ts"

const wednesdayNoon = new Date("2026-09-09T12:00:00")

describe("isReminderDue", () => {
  it("fires once when enabled at the matching local time", () => {
    const reminder = {
      ...DEFAULT_REMINDER,
      enabled: true,
      hour: 12,
      minute: 0,
      days: [3],
      lastFiredKey: null,
    }
    assert.equal(isReminderDue(reminder, wednesdayNoon), true)
  })

  it("does not fire on a different weekday or after already firing that day", () => {
    const reminder = {
      ...DEFAULT_REMINDER,
      enabled: true,
      hour: 12,
      minute: 0,
      days: [3],
      lastFiredKey: reminderDateKey(wednesdayNoon),
    }
    assert.equal(isReminderDue(reminder, wednesdayNoon), false)
    assert.equal(
      isReminderDue(
        { ...reminder, lastFiredKey: null, days: [1] },
        wednesdayNoon
      ),
      false
    )
  })

  it("treats an empty day list as every day", () => {
    const reminder = {
      ...DEFAULT_REMINDER,
      enabled: true,
      hour: 12,
      minute: 0,
      days: [],
      lastFiredKey: null,
    }
    assert.equal(isReminderDue(reminder, wednesdayNoon), true)
  })

  it("does not fire when disabled or at a different minute", () => {
    assert.equal(
      isReminderDue(
        { ...DEFAULT_REMINDER, enabled: false, hour: 12, minute: 0 },
        wednesdayNoon
      ),
      false
    )
    assert.equal(
      isReminderDue(
        { ...DEFAULT_REMINDER, enabled: true, hour: 12, minute: 1, days: [] },
        wednesdayNoon
      ),
      false
    )
  })
})

describe("markReminderFired", () => {
  it("stamps the local date so the reminder will not repeat until tomorrow", () => {
    const next = markReminderFired(DEFAULT_REMINDER, wednesdayNoon)
    assert.equal(next.lastFiredKey, "2026-09-09")
    assert.equal(
      isReminderDue(
        { ...next, enabled: true, hour: 12, minute: 0, days: [] },
        wednesdayNoon
      ),
      false
    )
  })
})

describe("parseReminder", () => {
  it("returns the default reminder for empty or invalid payloads", () => {
    assert.deepEqual(parseReminder(null), DEFAULT_REMINDER)
    assert.equal(parseReminder("{").enabled, false)
  })
})

describe("toggleReminderDay", () => {
  it("turns an empty list (every day) into all days minus the one clicked", () => {
    assert.deepEqual(toggleReminderDay([], 0), [1, 2, 3, 4, 5, 6])
  })

  it("stores a full week as an empty list", () => {
    assert.deepEqual(toggleReminderDay([1, 2, 3, 4, 5, 6], 0), [])
  })

  it("adds a second day without dropping the first", () => {
    assert.deepEqual(toggleReminderDay([0], 4), [0, 4])
  })
})

describe("isReminderDue window", () => {
  it("still fires a few minutes after the due clock time the same day", () => {
    const reminder = {
      ...DEFAULT_REMINDER,
      enabled: true,
      hour: 12,
      minute: 0,
      days: [],
      lastFiredKey: null,
    }
    assert.equal(isReminderDue(reminder, new Date("2026-09-09T12:02:00")), true)
    assert.equal(
      isReminderDue(reminder, new Date("2026-09-09T12:06:00")),
      false
    )
  })
})

describe("parseReminder con datos que no sirven", () => {
  it("devuelve el recordatorio por defecto cuando el JSON no es un objeto", () => {
    assert.deepEqual(parseReminder("5"), DEFAULT_REMINDER)
    assert.deepEqual(parseReminder("null"), DEFAULT_REMINDER)
  })

  it("completa la hora, el minuto y el último aviso cuando no son válidos", () => {
    const parsed = parseReminder(
      JSON.stringify({ hour: "9", minute: "10", lastFiredKey: 5 })
    )

    assert.equal(parsed.hour, DEFAULT_REMINDER.hour)
    assert.equal(parsed.minute, DEFAULT_REMINDER.minute)
    assert.equal(parsed.lastFiredKey, null)
  })
})

describe("parseReminder con valores guardados", () => {
  it("lee la hora, el minuto y el último aviso tal como se guardaron", () => {
    const parsed = parseReminder(
      JSON.stringify({
        hour: 9,
        minute: 15,
        lastFiredKey: "2026-10-05:9:15",
      })
    )

    assert.equal(parsed.hour, 9)
    assert.equal(parsed.minute, 15)
    assert.equal(parsed.lastFiredKey, "2026-10-05:9:15")
  })

  it("descarta los días que no son una lista de días válidos", () => {
    assert.deepEqual(parseReminder(JSON.stringify({ days: "lunes" })).days, [])
    assert.deepEqual(
      parseReminder(JSON.stringify({ days: [1, 9, 2, 1] })).days,
      [1, 2]
    )
  })

  it("vuelve a la hora por defecto cuando el aviso guardado no la tiene", () => {
    const parsed = parseReminder(JSON.stringify({ hour: 1e999, minute: 1e999 }))

    assert.equal(parsed.hour, DEFAULT_REMINDER.hour)
    assert.equal(parsed.minute, DEFAULT_REMINDER.minute)
  })
})
