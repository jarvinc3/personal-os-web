import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  daysInMonth,
  durationMinutesToHm,
  hm12To24,
  hm24To12Parts,
  hmToDurationMinutes,
  minuteOptionsForStep,
  parseDate,
  snapMinute,
} from "./wheels.types.ts"

describe("minuteOptionsForStep", () => {
  it("lists every minute from 00 to 59 when step is 1", () => {
    const options = minuteOptionsForStep(1)
    assert.equal(options.length, 60)
    assert.equal(options[0]?.value, "00")
    assert.equal(options[7]?.value, "07")
    assert.equal(options[59]?.value, "59")
  })

  it("lists multiples of 5 from 00 to 55", () => {
    const options = minuteOptionsForStep(5)
    assert.deepEqual(
      options.map((option) => option.value),
      ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"]
    )
  })

  it("lists multiples of 10 from 00 to 50", () => {
    const options = minuteOptionsForStep(10)
    assert.deepEqual(
      options.map((option) => option.value),
      ["00", "10", "20", "30", "40", "50"]
    )
  })
})

describe("snapMinute", () => {
  it("keeps any minute in 0-59 when step is 1", () => {
    assert.equal(snapMinute("07", 1), "07")
    assert.equal(snapMinute("59", 1), "59")
  })

  it("takes an unreadable or out-of-range minute to the valid range", () => {
    assert.equal(snapMinute("nada", 1), "00")
    assert.equal(snapMinute("99", 1), "59")
    assert.equal(snapMinute("-5", 1), "00")
  })

  it("snaps to the nearest multiple of 5", () => {
    assert.equal(snapMinute("07", 5), "05")
    assert.equal(snapMinute("08", 5), "10")
    assert.equal(snapMinute("58", 5), "00")
  })

  it("snaps to the nearest multiple of 10", () => {
    assert.equal(snapMinute("14", 10), "10")
    assert.equal(snapMinute("16", 10), "20")
  })
})

describe("hm24To12Parts", () => {
  it("preserves exact minutes when step is 1", () => {
    assert.equal(hm24To12Parts("09:07", 1).minute, "07")
    assert.equal(hm24To12Parts("21:07", 1).h12, "09")
    assert.equal(hm24To12Parts("21:07", 1).period, "PM")
  })

  it("snaps minutes when a coarser step is requested", () => {
    assert.equal(hm24To12Parts("09:07", 5).minute, "05")
    assert.equal(hm24To12Parts("09:16", 10).minute, "20")
  })
})

describe("durationMinutesToHm", () => {
  it("splits minutes under an hour as 00:mm", () => {
    assert.equal(durationMinutesToHm(25), "00:25")
    assert.equal(durationMinutesToHm(0), "00:00")
  })

  it("does not paint negative or unreadable durations", () => {
    assert.equal(durationMinutesToHm(-30), "00:00")
    assert.equal(durationMinutesToHm(Number.NaN), "00:00")
    assert.equal(durationMinutesToHm(90.7), "01:30")
  })

  it("splits hours and leftover minutes as HH:mm", () => {
    assert.equal(durationMinutesToHm(90), "01:30")
    assert.equal(durationMinutesToHm(120), "02:00")
    assert.equal(durationMinutesToHm(1440), "24:00")
  })
})

describe("hmToDurationMinutes", () => {
  it("reads duration hours and minutes from HH:mm", () => {
    assert.equal(hmToDurationMinutes("00:25"), 25)
    assert.equal(hmToDurationMinutes("01:30"), 90)
    assert.equal(hmToDurationMinutes("24:00"), 1440)
  })

  it("reads hours without minutes and rejects unreadable input", () => {
    assert.equal(hmToDurationMinutes("02"), 120)
    assert.equal(hmToDurationMinutes("nada"), 0)
    assert.equal(hmToDurationMinutes("-1:30"), 0)
  })
})

describe("hm12To24", () => {
  it("turns midnight and noon into the right 24-hour value", () => {
    assert.equal(hm12To24("12", "00", "AM"), "00:00")
    assert.equal(hm12To24("12", "30", "PM"), "12:30")
    assert.equal(hm12To24("07", "05", "PM"), "19:05")
    assert.equal(hm12To24("07", "05", "AM"), "07:05")
  })
})

describe("parseDate", () => {
  it("reads YYYY-MM-DD and ignores any other shape", () => {
    assert.deepEqual(parseDate("2026-10-25"), {
      year: "2026",
      month: "10",
      day: "25",
    })
    assert.equal(parseDate("2026-10-25T10:00"), null)
    assert.equal(parseDate("sin fecha"), null)
  })

  it("counts the days of a month, leap February included", () => {
    assert.equal(daysInMonth(2026, 1), 31)
    assert.equal(daysInMonth(2026, 2), 28)
    assert.equal(daysInMonth(2024, 2), 29)
  })
})
