export const DAY_MS = 86_400_000
export const DEFAULT_MIN_YEAR = 1900
export const DEFAULT_MAX_YEAR = 2100

export type DateRange = {
  min?: Date
  max?: Date
}

export type MonthPickerGridCell = {
  readonly date: Date
  readonly isOutside: boolean
}

export type MonthPickerGridRow = readonly MonthPickerGridCell[]

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

/** Fecha normalizada al inicio del día, dentro de min/max. */
export function clampDate(date: Date, min?: Date, max?: Date): Date {
  let value = startOfDay(date)

  if (min) {
    const minStart = startOfDay(min)
    if (value < minStart) {
      value = minStart
    }
  }

  if (max) {
    const maxStart = startOfDay(max)
    if (value > maxStart) {
      value = maxStart
    }
  }

  return value
}

/** Fecha válida dentro de min/max, ajustando el día al largo del mes. */
export function makeDate({
  year,
  month,
  day,
  min,
  max,
}: {
  year: number
  month: number
  day: number
} & DateRange): Date {
  const safeDay = Math.min(day, daysInMonth(year, month))
  return clampDate(new Date(year, month, safeDay), min, max)
}

export function shiftMonth({
  value,
  delta,
  min,
  max,
}: {
  value: Date
  delta: number
} & DateRange): Date {
  const first = new Date(value.getFullYear(), value.getMonth() + delta, 1)
  return makeDate({
    year: first.getFullYear(),
    month: first.getMonth(),
    day: value.getDate(),
    min,
    max,
  })
}

export function canShiftMonth({
  value,
  delta,
  min,
  max,
}: {
  value: Date
  delta: number
} & DateRange): boolean {
  if (delta === 0) {
    return false
  }

  const year = value.getFullYear()
  const month = value.getMonth()

  if (delta < 0) {
    if (!min) {
      return true
    }
    return new Date(year, month, 0) >= startOfDay(min)
  }

  if (!max) {
    return true
  }
  return new Date(year, month + 1, 1) <= startOfDay(max)
}

/** Avanza `amount` días, dentro de min/max. */
export function shiftDays({
  value,
  amount,
  min,
  max,
}: {
  value: Date
  amount: number
} & DateRange): Date {
  return clampDate(
    new Date(value.getFullYear(), value.getMonth(), value.getDate() + amount),
    min,
    max
  )
}

export function canShiftDays({
  value,
  amount,
  min,
  max,
}: {
  value: Date
  amount: number
} & DateRange): boolean {
  return (
    shiftDays({ value, amount, min, max }).getTime() !==
    startOfDay(value).getTime()
  )
}

export function startOfWeek(date: Date, weekStartsOn: number): Date {
  const diff = (date.getDay() - weekStartsOn + 7) % 7
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - diff)
}

export function buildWeekDays(weekStart: Date): readonly Date[] {
  return Array.from({ length: 7 }, (_, index) => {
    return new Date(
      weekStart.getFullYear(),
      weekStart.getMonth(),
      weekStart.getDate() + index
    )
  })
}

/** Cuadrícula del mes: días vecinos como casillas deshabilitadas. */
export function buildMonthGrid(
  value: Date,
  weekStartsOn: number
): readonly MonthPickerGridRow[] {
  const year = value.getFullYear()
  const month = value.getMonth()
  const leading = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7
  const totalDays = daysInMonth(year, month)
  const cells: MonthPickerGridCell[] = []

  for (let index = leading; index > 0; index--) {
    cells.push({
      date: new Date(year, month, 1 - index),
      isOutside: true,
    })
  }

  for (let day = 1; day <= totalDays; day++) {
    cells.push({ date: new Date(year, month, day), isOutside: false })
  }

  let trailingDay = 1
  while (cells.length % 7 !== 0) {
    cells.push({
      date: new Date(year, month + 1, trailingDay),
      isOutside: true,
    })
    trailingDay += 1
  }

  const rows: MonthPickerGridRow[] = []
  for (let index = 0; index < cells.length; index += 7) {
    rows.push(cells.slice(index, index + 7))
  }
  return rows
}

/**
 * Años de la rueda. Con min/max dados usa ese rango; sin ellos, un rango
 * amplio fijo que siempre incluye el año del valor.
 */
export function buildYearOptions({
  valueYear,
  minYear,
  maxYear,
}: {
  valueYear: number
  minYear?: number
  maxYear?: number
}): readonly number[] {
  const from = minYear ?? Math.min(DEFAULT_MIN_YEAR, valueYear)
  const to = maxYear ?? Math.max(DEFAULT_MAX_YEAR, valueYear)
  if (to < from) {
    throw new Error(
      `Rango de años inválido: el año máximo (${to}) es anterior al mínimo (${from})`
    )
  }

  return rangeNumbers(from, to)
}

export function rangeNumbers(from: number, to: number): readonly number[] {
  if (to < from) {
    return []
  }
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}
