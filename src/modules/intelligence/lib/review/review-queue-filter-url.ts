import {
  REVIEW_QUEUE_FILTER_DEFAULTS,
  REVIEW_QUEUE_FILTER_KEYS,
  SENDER_MAX_LENGTH,
  SUBJECT_MAX_LENGTH,
  isReviewQueueOrderFilter,
  isReviewQueuePartitionFilter,
  isReviewQueueRouteFilter,
  isReviewQueueSemanticTypeFilter,
  isReviewQueueStatusFilter,
  isReviewQueueTab,
  type ReviewQueueFilters,
} from "./review-queue-filter-options"
import {
  applyReviewQueueFilterPatch,
  orderConfidenceRange,
} from "./review-queue-filter-patch"

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function readReviewQueueFilters(search: {
  get(name: string): string | null
}): ReviewQueueFilters {
  const dateFrom = readDay(search.get(REVIEW_QUEUE_FILTER_KEYS.dateFrom))
  const dateTo = readDay(search.get(REVIEW_QUEUE_FILTER_KEYS.dateTo))
  const orderedDays = orderDays(dateFrom, dateTo)
  const confidence = orderConfidenceRange(
    readConfidence(search.get(REVIEW_QUEUE_FILTER_KEYS.confidenceMin)),
    readConfidence(search.get(REVIEW_QUEUE_FILTER_KEYS.confidenceMax))
  )
  return {
    tab: readChoice(
      search.get(REVIEW_QUEUE_FILTER_KEYS.tab),
      isReviewQueueTab,
      REVIEW_QUEUE_FILTER_DEFAULTS.tab
    ),
    status: readChoice(
      search.get(REVIEW_QUEUE_FILTER_KEYS.status),
      isReviewQueueStatusFilter,
      REVIEW_QUEUE_FILTER_DEFAULTS.status
    ),
    order: readChoice(
      search.get(REVIEW_QUEUE_FILTER_KEYS.order),
      isReviewQueueOrderFilter,
      REVIEW_QUEUE_FILTER_DEFAULTS.order
    ),
    partition: readChoice(
      search.get(REVIEW_QUEUE_FILTER_KEYS.partition),
      isReviewQueuePartitionFilter,
      REVIEW_QUEUE_FILTER_DEFAULTS.partition
    ),
    subject: readText(
      search.get(REVIEW_QUEUE_FILTER_KEYS.subject),
      SUBJECT_MAX_LENGTH
    ),
    sender: readText(
      search.get(REVIEW_QUEUE_FILTER_KEYS.sender),
      SENDER_MAX_LENGTH
    ),
    semanticType: readChoice(
      search.get(REVIEW_QUEUE_FILTER_KEYS.semanticType),
      isReviewQueueSemanticTypeFilter,
      REVIEW_QUEUE_FILTER_DEFAULTS.semanticType
    ),
    route: readChoice(
      search.get(REVIEW_QUEUE_FILTER_KEYS.route),
      isReviewQueueRouteFilter,
      REVIEW_QUEUE_FILTER_DEFAULTS.route
    ),
    confidenceMin: confidence.min,
    confidenceMax: confidence.max,
    dateFrom: orderedDays.from,
    dateTo: orderedDays.to,
    uncertain: search.get(REVIEW_QUEUE_FILTER_KEYS.uncertain) === "true",
  }
}

/**
 * URL con el cambio aplicado, o `null` si nada cambió. Conserva el resto de
 * parámetros de la ruta (pestaña superior, hojas) y no escribe los valores por
 * defecto.
 */
export function reviewQueueFiltersHref(
  pathname: string,
  currentQuery: string,
  patch: Partial<ReviewQueueFilters>
): string | null {
  const current = new URLSearchParams(currentQuery)
  const nextFilters = applyReviewQueueFilterPatch(
    readReviewQueueFilters(current),
    patch
  )
  const next = new URLSearchParams(currentQuery)
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.tab, nextFilters.tab, "pending")
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.status, nextFilters.status, "ALL")
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.order, nextFilters.order, "OLDEST")
  writeFilter(
    next,
    REVIEW_QUEUE_FILTER_KEYS.partition,
    nextFilters.partition,
    "ALL"
  )
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.subject, nextFilters.subject, "")
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.sender, nextFilters.sender, "")
  writeFilter(
    next,
    REVIEW_QUEUE_FILTER_KEYS.semanticType,
    nextFilters.semanticType,
    "ALL"
  )
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.route, nextFilters.route, "ALL")
  writeFilter(
    next,
    REVIEW_QUEUE_FILTER_KEYS.confidenceMin,
    nextFilters.confidenceMin === null ? "" : String(nextFilters.confidenceMin),
    ""
  )
  writeFilter(
    next,
    REVIEW_QUEUE_FILTER_KEYS.confidenceMax,
    nextFilters.confidenceMax === null ? "" : String(nextFilters.confidenceMax),
    ""
  )
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.dateFrom, nextFilters.dateFrom, "")
  writeFilter(next, REVIEW_QUEUE_FILTER_KEYS.dateTo, nextFilters.dateTo, "")
  writeFilter(
    next,
    REVIEW_QUEUE_FILTER_KEYS.uncertain,
    String(nextFilters.uncertain),
    "false"
  )

  const nextHref = toHref(pathname, next)
  const currentHref = toHref(pathname, current)
  return nextHref === currentHref ? null : nextHref
}

function readChoice<T extends string>(
  value: string | null,
  isValid: (candidate: string | undefined) => candidate is T,
  fallback: T
): T {
  const candidate = value ?? undefined
  return isValid(candidate) ? candidate : fallback
}

function readText(value: string | null, maxLength: number): string {
  return (value ?? "").trim().slice(0, maxLength)
}

function readDay(value: string | null): string {
  const day = (value ?? "").trim()
  if (!DAY_PATTERN.test(day)) {
    return ""
  }
  const parsed = new Date(`${day}T00:00:00.000Z`)
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== day
  ) {
    return ""
  }
  return day
}

function readConfidence(value: string | null): number | null {
  if (value === null || value.trim() === "") {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : null
}

function orderDays(
  dateFrom: string,
  dateTo: string
): { from: string; to: string } {
  if (dateFrom && dateTo && dateFrom > dateTo) {
    return { from: dateTo, to: dateFrom }
  }
  return { from: dateFrom, to: dateTo }
}

function writeFilter(
  params: URLSearchParams,
  key: string,
  value: string,
  fallback: string
): void {
  const nextValue = value && value !== fallback ? value : null
  const currentValue = params.get(key)
  if (nextValue === currentValue) {
    return
  }
  if (nextValue === null) {
    params.delete(key)
    return
  }
  params.set(key, nextValue)
}

function toHref(pathname: string, params: URLSearchParams): string {
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}
