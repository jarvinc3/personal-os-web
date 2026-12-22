import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  currentMonthJumpDirection,
  dateInMonthKey,
  extendMonthRange,
  initialMonthRange,
  intersectIsoDateRange,
  isMonthInRange,
  isoMonthBounds,
  listYearMonths,
  monthKey,
  monthStartFromKey,
  nextMonthKey,
  parseMonthKey,
  previousMonthsBounds,
  rangeForSelectedMonth,
  yearsTouched,
} from "./month-window.ts"

describe("initialMonthRange", () => {
  it("spans 12 months back and stops at the next month", () => {
    const range = initialMonthRange(new Date(2026, 8, 22))
    assert.equal(range.from.getFullYear(), 2025)
    assert.equal(range.from.getMonth(), 8)
    assert.equal(range.from.getDate(), 1)
    assert.equal(range.to.getFullYear(), 2026)
    assert.equal(range.to.getMonth(), 9)
    assert.equal(range.to.getDate(), 1)
  })
})

describe("extendMonthRange", () => {
  it("extends the future edge without capping it at the next month", () => {
    const range = {
      from: new Date(2025, 8, 1),
      to: new Date(2026, 11, 1),
    }
    const next = extendMonthRange({
      range,
      active: new Date(2026, 11, 15),
    })
    assert.equal(next.from.getTime(), range.from.getTime())
    assert.equal(next.to.getFullYear(), 2027)
    assert.equal(next.to.getMonth(), 11)
    assert.equal(next.to.getDate(), 1)
  })

  it("extends the past edge when the active month is near the start", () => {
    const range = {
      from: new Date(2025, 8, 1),
      to: new Date(2027, 6, 1),
    }
    const next = extendMonthRange({
      range,
      active: new Date(2025, 8, 1),
    })
    assert.equal(next.from.getFullYear(), 2024)
    assert.equal(next.from.getMonth(), 8)
    assert.equal(next.from.getDate(), 1)
    assert.equal(next.to.getTime(), range.to.getTime())
    assert.deepEqual(yearsTouched(next.from, next.to), [2024, 2025, 2026, 2027])
  })

  it("does not extend when the active month is in the middle", () => {
    const range = {
      from: new Date(2025, 8, 1),
      to: new Date(2027, 8, 1),
    }
    const next = extendMonthRange({
      range,
      active: new Date(2026, 8, 1),
    })
    assert.equal(next, range)
  })

  it("extends before the old start instead of jumping to a capped edge", () => {
    const range = {
      from: new Date(2025, 0, 1),
      to: new Date(2027, 1, 1),
    }
    const next = extendMonthRange({
      range,
      active: new Date(2025, 1, 1),
    })
    assert.equal(next.from.getFullYear(), 2024)
    assert.equal(next.from.getMonth(), 1)
    assert.equal(next.to.getTime(), range.to.getTime())
  })
})

describe("isMonthInRange", () => {
  it("includes both endpoints and rejects months outside", () => {
    const range = {
      from: new Date(2025, 11, 1),
      to: new Date(2027, 0, 1),
    }
    assert.equal(isMonthInRange(range, "2025-12"), true)
    assert.equal(isMonthInRange(range, "2026-06"), true)
    assert.equal(isMonthInRange(range, "2027-01"), true)
    assert.equal(isMonthInRange(range, "2025-11"), false)
    assert.equal(isMonthInRange(range, "2027-02"), false)
  })
})

describe("rangeForSelectedMonth", () => {
  it("keeps the same range when the selected month sits in the middle", () => {
    const range = {
      from: new Date(2025, 11, 1),
      to: new Date(2027, 0, 1),
    }

    const next = rangeForSelectedMonth({ range, key: "2026-06" })

    assert.equal(next, range)
  })

  it("extends the range when the selected month touches an edge", () => {
    const range = {
      from: new Date(2025, 11, 1),
      to: new Date(2027, 0, 1),
    }

    const next = rangeForSelectedMonth({ range, key: "2026-12" })

    assert.equal(next.from.getTime(), range.from.getTime())
    assert.equal(next.to.getFullYear(), 2027)
    assert.equal(next.to.getMonth(), 11)
  })

  it("recenters a new window around a far future selection", () => {
    const range = {
      from: new Date(2025, 11, 1),
      to: new Date(2027, 0, 1),
    }

    const next = rangeForSelectedMonth({ range, key: "2100-01" })

    assert.equal(next.from.getFullYear(), 2099)
    assert.equal(next.from.getMonth(), 0)
    assert.equal(next.to.getFullYear(), 2101)
    assert.equal(next.to.getMonth(), 0)
    assert.deepEqual(yearsTouched(next.from, next.to), [2099, 2100, 2101])
  })

  it("recenters a new window around a far past selection", () => {
    const range = {
      from: new Date(2025, 11, 1),
      to: new Date(2027, 0, 1),
    }

    const next = rangeForSelectedMonth({ range, key: "1990-06" })

    assert.equal(next.from.getFullYear(), 1989)
    assert.equal(next.from.getMonth(), 5)
    assert.equal(next.to.getFullYear(), 1991)
    assert.equal(next.to.getMonth(), 5)
  })
})

describe("month helpers", () => {
  it("builds the first day of a month key", () => {
    const start = monthStartFromKey("2026-09")
    assert.equal(start.getFullYear(), 2026)
    assert.equal(start.getMonth(), 8)
    assert.equal(start.getDate(), 1)
  })

  it("keeps the day of the date inside the month, clamped to its length", () => {
    assert.equal(dateInMonthKey(new Date(2026, 0, 31), "2026-02").getDate(), 28)
    assert.equal(dateInMonthKey(new Date(2028, 0, 31), "2028-02").getDate(), 29)
    assert.equal(dateInMonthKey(new Date(2026, 0, 15), "2026-11").getDate(), 15)
  })
})

describe("listYearMonths", () => {
  it("includes both range endpoints", () => {
    const months = listYearMonths(new Date(2026, 10, 1), new Date(2027, 0, 1))
    assert.deepEqual(months, [
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
    ])
  })
})

describe("monthKey", () => {
  it("pads the month and round-trips", () => {
    assert.equal(monthKey(2026, 9), "2026-09")
    assert.deepEqual(parseMonthKey("2026-09"), { year: 2026, month: 9 })
  })
})

describe("nextMonthKey", () => {
  it("pasa de diciembre a enero del año siguiente", () => {
    assert.equal(nextMonthKey("2026-12"), "2027-01")
  })

  it("avanza un mes dentro del mismo año", () => {
    assert.equal(nextMonthKey("2026-01"), "2026-02")
    assert.equal(nextMonthKey("2026-11"), "2026-12")
  })
})

describe("currentMonthJumpDirection", () => {
  it("no muestra el atajo cuando el mes activo es el actual", () => {
    assert.equal(
      currentMonthJumpDirection({
        activeMonthKey: "2026-10",
        currentMonthKey: "2026-10",
      }),
      null
    )
  })

  it("apunta hacia abajo si el mes actual queda después del activo", () => {
    assert.equal(
      currentMonthJumpDirection({
        activeMonthKey: "2025-12",
        currentMonthKey: "2026-01",
      }),
      "down"
    )
  })

  it("apunta hacia arriba si el mes actual queda antes del activo", () => {
    assert.equal(
      currentMonthJumpDirection({
        activeMonthKey: "2027-02",
        currentMonthKey: "2026-12",
      }),
      "up"
    )
  })
})

describe("isoMonthBounds", () => {
  it("uses inclusive calendar days", () => {
    assert.deepEqual(isoMonthBounds(2026, 9), {
      dateFrom: "2026-09-01",
      dateTo: "2026-09-30",
    })
    assert.deepEqual(isoMonthBounds(2026, 2), {
      dateFrom: "2026-02-01",
      dateTo: "2026-02-28",
    })
    assert.deepEqual(isoMonthBounds(2026, 10), {
      dateFrom: "2026-10-01",
      dateTo: "2026-10-31",
    })
  })
})

describe("intersectIsoDateRange", () => {
  it("clips a year window to filter dates", () => {
    assert.deepEqual(
      intersectIsoDateRange({
        windowFrom: "2026-01-01",
        windowTo: "2026-12-31",
        filterFrom: "2026-03-01",
        filterTo: "2026-03-31",
      }),
      { dateFrom: "2026-03-01", dateTo: "2026-03-31" }
    )
    assert.equal(
      intersectIsoDateRange({
        windowFrom: "2025-01-01",
        windowTo: "2025-12-31",
        filterFrom: "2026-03-01",
        filterTo: "2026-03-31",
      }),
      null
    )
  })

  it("keeps the window edge when only one filter date arrives", () => {
    assert.deepEqual(
      intersectIsoDateRange({
        windowFrom: "2026-01-01",
        windowTo: "2026-12-31",
        filterTo: "2026-03-31",
      }),
      { dateFrom: "2026-01-01", dateTo: "2026-03-31" }
    )
  })
})

describe("previousMonthsBounds", () => {
  it("covers the three full months before October 2026", () => {
    assert.deepEqual(previousMonthsBounds(new Date(2026, 9, 11), 3), {
      dateFrom: "2026-07-01",
      dateTo: "2026-09-30",
    })
  })
})
