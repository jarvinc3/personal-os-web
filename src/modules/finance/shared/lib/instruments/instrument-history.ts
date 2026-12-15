import type { FinanceInstrumentHistoryItem } from "@/src/modules/finance/shared/types/entities.types"

export function instrumentHistoryLabel(
  item: FinanceInstrumentHistoryItem
): string {
  if (item.kind === "CREDIT_LIMIT_CHANGED") {
    return "Cambio de límite"
  }
  if (item.kind === "ADJUSTMENT") {
    return "Ajuste de saldo"
  }
  if (item.kind === "STATEMENT_CLOSED") {
    return "Corte cerrado"
  }
  return item.kind
}

export type InstrumentHistoryLimitValues = {
  previousLimit: number | string | null
  nextLimit: number | string
}

export function instrumentHistoryLimitValues(
  item: FinanceInstrumentHistoryItem
): InstrumentHistoryLimitValues | null {
  if (item.kind !== "CREDIT_LIMIT_CHANGED") {
    return null
  }
  const rawPrevious = item.payload.previousLimit
  const nextLimit = item.payload.nextLimit
  if (typeof nextLimit !== "number" && typeof nextLimit !== "string") {
    return null
  }
  const previousLimit =
    typeof rawPrevious === "number" || typeof rawPrevious === "string"
      ? rawPrevious
      : null
  return { previousLimit, nextLimit }
}

export function instrumentHistoryLimitTransition(
  item: FinanceInstrumentHistoryItem
): string | null {
  const values = instrumentHistoryLimitValues(item)
  if (!values) {
    return null
  }
  if (values.previousLimit === null) {
    return `Límite inicial: ${values.nextLimit}`
  }
  return `${values.previousLimit} → ${values.nextLimit}`
}
