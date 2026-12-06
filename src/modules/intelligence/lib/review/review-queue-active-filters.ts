import { formatDayMonthYear } from "@/src/shared/lib/format/date-format"
import { parseDate } from "@/src/shared/types/wheels.types"

import {
  REVIEW_QUEUE_FILTER_DEFAULTS,
  type ActiveReviewFilter,
  type ReviewQueueFilters,
} from "./review-queue-filter-options"

export function activeReviewFilters(
  filters: ReviewQueueFilters
): ActiveReviewFilter[] {
  const active: ActiveReviewFilter[] = []
  if (filters.subject) {
    active.push({ kind: "subject", value: filters.subject })
  }
  if (filters.sender) {
    active.push({ kind: "sender", value: filters.sender })
  }
  if (filters.dateFrom) {
    active.push({ kind: "dateFrom", value: filters.dateFrom })
  }
  if (filters.dateTo) {
    active.push({ kind: "dateTo", value: filters.dateTo })
  }
  if (filters.order === "NEWEST") {
    active.push({ kind: "order", value: "NEWEST" })
  } else if (filters.order === "IMPACT") {
    active.push({ kind: "order", value: "IMPACT" })
  }
  if (filters.semanticType !== "ALL") {
    active.push({ kind: "semanticType", value: filters.semanticType })
  }
  if (filters.route !== "ALL") {
    active.push({ kind: "route", value: filters.route })
  }
  if (filters.confidenceMin !== null) {
    active.push({ kind: "confidenceMin", value: filters.confidenceMin })
  }
  if (filters.confidenceMax !== null) {
    active.push({ kind: "confidenceMax", value: filters.confidenceMax })
  }
  if (filters.partition !== "ALL") {
    active.push({ kind: "partition", value: filters.partition })
  }
  if (filters.tab === "reviewed" && filters.status !== "ALL") {
    active.push({ kind: "status", value: filters.status })
  }
  if (filters.uncertain) {
    active.push({ kind: "uncertain" })
  }
  return active
}

/** Quita solo el filtro de un chip y conserva el resto de la búsqueda. */
export function removeReviewFilter(
  filters: ReviewQueueFilters,
  filter: ActiveReviewFilter
): ReviewQueueFilters {
  switch (filter.kind) {
    case "subject":
      return { ...filters, subject: "" }
    case "sender":
      return { ...filters, sender: "" }
    case "dateFrom":
      return { ...filters, dateFrom: "" }
    case "dateTo":
      return { ...filters, dateTo: "" }
    case "order":
      return { ...filters, order: "OLDEST" }
    case "semanticType":
      return { ...filters, semanticType: "ALL" }
    case "route":
      return { ...filters, route: "ALL" }
    case "confidenceMin":
      return { ...filters, confidenceMin: null }
    case "confidenceMax":
      return { ...filters, confidenceMax: null }
    case "partition":
      return { ...filters, partition: "ALL" }
    case "status":
      return { ...filters, status: "ALL" }
    case "uncertain":
      return { ...filters, uncertain: false }
  }
}

/** Limpiar deja la pestaña actual y vuelve a la cola completa de esa pestaña. */
export function clearReviewFilters(
  filters: ReviewQueueFilters
): ReviewQueueFilters {
  return { ...REVIEW_QUEUE_FILTER_DEFAULTS, tab: filters.tab }
}

/** Día `YYYY-MM-DD` con el locale del perfil, o el valor crudo si no es válido. */
export function formatReviewDay(day: string, locale: string): string {
  const parsed = parseDate(day)
  if (!parsed) {
    return day
  }
  return formatDayMonthYear(
    new Date(Number(parsed.year), Number(parsed.month) - 1, Number(parsed.day)),
    locale
  )
}
