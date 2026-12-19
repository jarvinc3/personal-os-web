import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildMonthGrid,
  buildWeekDays,
  buildYearOptions,
  canShiftDays,
  canShiftMonth,
  clampDate,
  makeDate,
  rangeNumbers,
  shiftDays,
  shiftMonth,
  startOfDay,
  startOfWeek,
} from "./month-picker-dates"

describe("month picker date bounds", () => {
  it("clamps a date to the inclusive start of min and max", () => {
    const min = new Date(2026, 9, 10, 18, 30)
    const max = new Date(2026, 9, 20, 7, 15)

    assert.equal(
      clampDate(new Date(2026, 9, 1), min, max).getTime(),
      startOfDay(min).getTime()
    )
    assert.equal(
      clampDate(new Date(2026, 9, 25), min, max).getTime(),
      startOfDay(max).getTime()
    )
    assert.equal(
      clampDate(new Date(2026, 9, 15), min, max).getTime(),
      startOfDay(new Date(2026, 9, 15)).getTime()
    )
  })

  it("adjusts the day to the month length when making a date", () => {
    const february = makeDate({ year: 2026, month: 1, day: 31 })
    const leapFebruary = makeDate({ year: 2028, month: 1, day: 31 })

    assert.equal(february.getDate(), 28)
    assert.equal(leapFebruary.getDate(), 29)
  })

  it("shifts months keeping the day inside the target month and bounds", () => {
    const january31 = new Date(2026, 0, 31)

    assert.equal(shiftMonth({ value: january31, delta: 1 }).getDate(), 28)
    assert.equal(shiftMonth({ value: january31, delta: 1 }).getMonth(), 1)

    const min = new Date(2026, 2, 10)
    const max = new Date(2026, 4, 20)
    assert.equal(
      shiftMonth({ value: january31, delta: -1, min, max }).getTime(),
      min.getTime()
    )
    assert.equal(
      shiftMonth({
        value: new Date(2026, 4, 15),
        delta: 1,
        min,
        max,
      }).getTime(),
      startOfDay(max).getTime()
    )
  })

  it("disables month shifts at the boundary months", () => {
    const min = new Date(2026, 9, 15)
    const max = new Date(2026, 11, 5)

    assert.equal(
      canShiftMonth({
        value: new Date(2026, 9, 20),
        delta: -1,
        min,
        max,
      }),
      false
    )
    assert.equal(
      canShiftMonth({ value: new Date(2026, 9, 20), delta: 1, min, max }),
      true
    )
    assert.equal(
      canShiftMonth({ value: new Date(2026, 11, 1), delta: 1, min, max }),
      false
    )
    assert.equal(
      canShiftMonth({ value: new Date(2026, 10, 1), delta: -1, min, max }),
      true
    )
  })

  it("shifts days across months and stops at min/max", () => {
    const min = new Date(2026, 9, 10)
    const max = new Date(2026, 9, 20)

    assert.equal(
      shiftDays({
        value: new Date(2026, 9, 2),
        amount: 7,
        min,
        max,
      }).getTime(),
      min.getTime()
    )
    assert.equal(
      canShiftDays({ value: new Date(2026, 9, 8), amount: 1, min, max }),
      true
    )
    assert.equal(
      canShiftDays({ value: new Date(2026, 9, 10), amount: -1, min, max }),
      false
    )
    assert.equal(
      canShiftDays({ value: new Date(2026, 9, 20), amount: 1, min, max }),
      false
    )
    assert.equal(
      shiftDays({
        value: new Date(2026, 9, 18),
        amount: 7,
        min,
        max,
      }).getTime(),
      max.getTime()
    )
  })
})

describe("month picker calendar grids", () => {
  it("starts the week on the requested day", () => {
    const wednesday = new Date(2026, 9, 14)

    assert.equal(startOfWeek(wednesday, 1).getDate(), 12)
    assert.equal(startOfWeek(wednesday, 1).getDay(), 1)
    assert.equal(startOfWeek(wednesday, 0).getDate(), 11)
    assert.equal(buildWeekDays(startOfWeek(wednesday, 1)).length, 7)
  })

  it("builds full week rows with neighboring days marked outside", () => {
    const rows = buildMonthGrid(new Date(2026, 9, 14), 1)
    const cells = rows.flat()

    assert.equal(
      rows.every((row) => row.length === 7),
      true
    )
    assert.equal(cells.length % 7, 0)
    assert.equal(cells.filter((cell) => !cell.isOutside).length, 31)
    assert.equal(cells.find((cell) => !cell.isOutside)?.date.getDate(), 1)
    assert.equal(rows[0]?.[0]?.isOutside, true)
  })
})

describe("month picker options", () => {
  it("uses min/max years or a wide range that includes the value year", () => {
    assert.deepEqual(
      buildYearOptions({ valueYear: 2026, minYear: 2024, maxYear: 2028 }),
      [2024, 2025, 2026, 2027, 2028]
    )
    const unbounded = buildYearOptions({ valueYear: 2200 })
    assert.equal(unbounded[0], 1900)
    assert.equal(unbounded.at(-1), 2200)
    assert.equal(unbounded.includes(2026), true)
  })

  it("rejects a year range whose minimum is after its maximum", () => {
    assert.throws(
      () => buildYearOptions({ valueYear: 2026, minYear: 2028, maxYear: 2024 }),
      /Rango de años inválido/
    )
  })

  it("builds inclusive ranges and an empty range when reversed", () => {
    assert.deepEqual(rangeNumbers(3, 5), [3, 4, 5])
    assert.deepEqual(rangeNumbers(5, 3), [])
  })
})
