export type FinanceMoneyDisplay = {
  currency: string
  showCents: boolean
  compactNumbers: boolean
  /** Locale for digits, separators and the date labels beside the amount. */
  locale: string
  /** When true, prefixes `+` / `−` before the currency code (e.g. `+DOP $10`). */
  leadingSign?: boolean
}

export type MoneySign = "+" | "−"

/** Text tone of a signed amount: the sign decides the color. */
export const MONEY_SIGN_TONE: Record<MoneySign, string> = {
  "+": "text-success",
  "−": "text-destructive",
}

/** Digits and a single decimal point. Commas become dots. Letters are dropped. */
export function sanitizeAmountInput(value: string): string {
  const cleaned = value.replace(/[^\d.,]/g, "")
  if (cleaned.includes(",") && cleaned.includes(".")) {
    return sanitizeWithDecimalSeparatorLast(cleaned)
  }
  const normalized = isThousandsSeparated(cleaned)
    ? cleaned.replaceAll(",", "")
    : cleaned.replaceAll(",", ".")
  let seenDot = false
  let next = ""
  for (const char of normalized) {
    if (char >= "0" && char <= "9") {
      next += char
      continue
    }
    if (char === "." && !seenDot) {
      seenDot = true
      next += "."
    }
  }
  return next
}

/**
 * `1.234,56` and `1,234.56` both mean the same: the separator closest to the
 * digits is the decimal one and the other groups thousands.
 */
function sanitizeWithDecimalSeparatorLast(value: string): string {
  const decimalIndex = Math.max(value.lastIndexOf(","), value.lastIndexOf("."))
  const integerDigits = value.slice(0, decimalIndex).replace(/[.,]/g, "")
  const decimalDigits = value.slice(decimalIndex + 1).replace(/[.,]/g, "")
  return `${integerDigits}.${decimalDigits}`
}

/**
 * `1,234,567.89` groups thousands; `1,50` is a decimal comma. A comma followed
 * by exactly three digits is grouping, never a decimal separator.
 */
const THOUSANDS_SEPARATED = /^\d{1,3}(,\d{3})+(\.\d*)?$/

function isThousandsSeparated(value: string): boolean {
  return THOUSANDS_SEPARATED.test(value)
}

/** Separadores del locale: agrupación de miles y decimal. */
function amountSeparators(locale: string): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.89)
  return {
    group: parts.find((part) => part.type === "group")?.value ?? ",",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  }
}

function groupDigits(digits: string, group: string): string {
  if (digits.length <= 3 || !/^\d+$/.test(digits)) {
    return digits
  }
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, group)
}

/**
 * Agrupa los miles mientras se escribe, con los separadores del locale. El
 * valor guardado sigue siendo el string sin agrupar que espera el API.
 */
export function formatAmountInput(value: string, locale: string): string {
  const trimmed = value.trim()
  if (!trimmed) {
    return ""
  }
  const { group, decimal } = amountSeparators(locale)
  const sign = trimmed.startsWith("-") ? "-" : ""
  const unsigned = sign ? trimmed.slice(1) : trimmed
  const [integerDigits = "", ...decimalParts] = unsigned.split(".")
  const integer = groupDigits(
    integerDigits || (decimalParts.length > 0 ? "0" : ""),
    group
  )
  if (decimalParts.length === 0) {
    return `${sign}${integer}`
  }
  return `${sign}${integer}${decimal}${decimalParts.join("")}`
}

/** Vuelve al string guardado: sin agrupar y con punto decimal. */
export function parseAmountInput(value: string, locale: string): string {
  const { group, decimal } = amountSeparators(locale)
  const withoutGroups = value.replaceAll(group, "")
  const normalized =
    decimal === "." ? withoutGroups : withoutGroups.replaceAll(decimal, ".")
  return sanitizeAmountInput(normalized)
}

export function parseFinanceMoney(
  value: string | number | null | undefined
): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value !== "string") {
    return null
  }
  const trimmed = value.trim()
  if (!trimmed) {
    return null
  }
  if (THOUSANDS_SEPARATED.test(trimmed)) {
    return parseFinanceMoney(trimmed.replaceAll(",", ""))
  }
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/** Difference between two money values, or null when either one is missing. */
export function financeMoneyDifference(
  current: string | number | null | undefined,
  next: string | number | null | undefined
): number | null {
  const currentAmount = parseFinanceMoney(current)
  const nextAmount = parseFinanceMoney(next)
  if (currentAmount === null || nextAmount === null) {
    return null
  }
  return nextAmount - currentAmount
}

/**
 * Narrow currency glyph. English locale keeps `$` / `€` stable.
 * Some Spanish ICU data returns the ISO code again (`DOP` → `DOP`),
 * which would render as `DOP DOP 3,000`. That repeat becomes `$`.
 */
export function currencyGlyph(
  currency: string,
  narrowSymbol: string | undefined
): string | null {
  if (!narrowSymbol) {
    return null
  }
  if (narrowSymbol.trim().toUpperCase() === currency) {
    return "$"
  }
  return narrowSymbol
}

export function narrowCurrencySymbol(currency: string): string | null {
  const symbol = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(0)
    .find((part) => part.type === "currency")?.value
  return currencyGlyph(currency, symbol)
}

function leadingSignPrefix(amount: number): string {
  if (amount === 0) {
    return ""
  }
  return amount < 0 ? "−" : "+"
}

export function formatFinanceMoney(
  value: string | number | null | undefined,
  display: FinanceMoneyDisplay
): string {
  const amount = parseFinanceMoney(value)
  const currency = display.currency.trim().toUpperCase()
  if (amount === null || !currency) {
    return "—"
  }
  try {
    const symbol = narrowCurrencySymbol(currency)

    if (!symbol) {
      return "—"
    }

    const formattedAmount = new Intl.NumberFormat(display.locale, {
      style: "decimal",
      minimumFractionDigits: display.showCents ? 2 : 0,
      maximumFractionDigits: display.showCents ? 2 : 0,
      notation: display.compactNumbers ? "compact" : "standard",
    }).format(Math.abs(amount))

    if (display.leadingSign) {
      return `${leadingSignPrefix(amount)}${currency} ${symbol}${formattedAmount}`
    }

    const sign = amount < 0 ? "−" : ""
    return `${currency} ${sign}${symbol}${formattedAmount}`
  } catch {
    return "—"
  }
}

export function formatCompactFinanceMoney(
  value: string | number | null | undefined,
  display: FinanceMoneyDisplay
): string {
  return formatFinanceMoney(value, { ...display, compactNumbers: true })
}

/**
 * Amount without the currency, for a second figure that repeats the first
 * one's currency: `RD$ 5,000 → 6,500`.
 */
export function formatFinanceAmount(
  value: string | number | null | undefined,
  display: Pick<FinanceMoneyDisplay, "showCents" | "locale">
): string {
  const amount = parseFinanceMoney(value)
  if (amount === null) {
    return "—"
  }
  return new Intl.NumberFormat(display.locale, {
    style: "decimal",
    minimumFractionDigits: display.showCents ? 2 : 0,
    maximumFractionDigits: display.showCents ? 2 : 0,
  }).format(Math.abs(amount))
}

/** Sign of an amount: `null` for zero and for an amount that cannot be read. */
export function moneySign(
  value: string | number | null | undefined
): MoneySign | null {
  const amount = parseFinanceMoney(value)
  if (amount === null || amount === 0) {
    return null
  }
  return amount > 0 ? "+" : "−"
}

/**
 * Amount with its sign in front and the currency after it: `+ DOP $1,200` or
 * `− DOP $1,200`. Without a sign it is the plain formatted amount.
 */
export function signedFinanceMoney(
  value: string | number | null | undefined,
  display: FinanceMoneyDisplay,
  sign: MoneySign | null
): string {
  if (!sign) {
    return formatFinanceMoney(value, display)
  }
  const amount = parseFinanceMoney(value)
  const absolute = amount === null ? null : Math.abs(amount)
  return `${sign} ${formatFinanceMoney(absolute, display)}`
}

/**
 * Compact amount without the currency code, for the narrow centre of a chart
 * where the currency is already spelled out beside every row. It keeps one
 * decimal and cuts it instead of rounding to the next unit: 1,589,341 is
 * `1.5 M`, not `2 M`.
 */
export function formatCompactFinanceAmount(
  value: string | number | null | undefined,
  locale: string
): string {
  const amount = parseFinanceMoney(value)
  if (amount === null) {
    return "—"
  }
  const parts = truncateCompactFraction(
    compactNumberParts(locale, Math.abs(amount))
  )
  const formatted = parts.map((part) => part.value).join("")
  return amount < 0 ? `−${formatted}` : formatted
}

/**
 * `maximumFractionDigits` is capped at 20, so the formatter exposes the exact
 * fraction of the compact unit. The one-decimal cut is done on its parts
 * because `roundingMode` is not available in every supported browser.
 */
function compactNumberParts(
  locale: string,
  value: number
): Intl.NumberFormatPart[] {
  return new Intl.NumberFormat(locale, {
    style: "decimal",
    notation: "compact",
    maximumFractionDigits: 20,
  }).formatToParts(value)
}

function truncateCompactFraction(
  parts: readonly Intl.NumberFormatPart[]
): Intl.NumberFormatPart[] {
  const fraction = parts.find((part) => part.type === "fraction")
  if (!fraction) {
    return [...parts]
  }
  const shown = fraction.value.slice(0, 1)
  if (shown === "0") {
    return parts.filter(
      (part) => part.type !== "fraction" && part.type !== "decimal"
    )
  }
  return parts.map((part) =>
    part.type === "fraction" ? { ...part, value: shown } : part
  )
}
