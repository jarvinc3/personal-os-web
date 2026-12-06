import {
  SENDER_MAX_LENGTH,
  SUBJECT_MAX_LENGTH,
  type ReviewQueueFilters,
} from "./review-queue-filter-options"

/** Un cambio parcial, ya normalizado, sobre los filtros actuales. */
export function applyReviewQueueFilterPatch(
  filters: ReviewQueueFilters,
  patch: Partial<ReviewQueueFilters>
): ReviewQueueFilters {
  const subject = patch.subject ?? filters.subject
  const sender = patch.sender ?? filters.sender
  const confidence = orderConfidenceRange(
    patch.confidenceMin === undefined
      ? filters.confidenceMin
      : patch.confidenceMin,
    patch.confidenceMax === undefined
      ? filters.confidenceMax
      : patch.confidenceMax
  )
  return {
    ...filters,
    ...patch,
    subject: subject.trim().slice(0, SUBJECT_MAX_LENGTH),
    sender: sender.trim().slice(0, SENDER_MAX_LENGTH),
    confidenceMin: confidence.min,
    confidenceMax: confidence.max,
  }
}

/**
 * Une un cambio en el borrador de la hoja sin recortar el texto: recortar en
 * cada tecla borra el espacio que separa la palabra que se está escribiendo.
 */
export function patchReviewQueueDraft(
  draft: ReviewQueueFilters,
  patch: Partial<ReviewQueueFilters>
): ReviewQueueFilters {
  return { ...draft, ...patch }
}

/**
 * Mantiene el rango ordenado al elegir un día: un `Desde` posterior al `Hasta`
 * mueve el otro extremo en vez de dejar una petición que el API rechaza.
 */
export function reviewQueueDatePatch(
  field: "dateFrom" | "dateTo",
  day: string,
  filters: ReviewQueueFilters
): Partial<ReviewQueueFilters> {
  if (field === "dateFrom") {
    const movesTo = Boolean(day && filters.dateTo && day > filters.dateTo)
    return { dateFrom: day, ...(movesTo ? { dateTo: day } : {}) }
  }
  const movesFrom = Boolean(day && filters.dateFrom && day < filters.dateFrom)
  return { dateTo: day, ...(movesFrom ? { dateFrom: day } : {}) }
}

export function orderConfidenceRange(
  min: number | null,
  max: number | null
): { min: number | null; max: number | null } {
  if (min !== null && max !== null && min > max) {
    return { min: max, max: min }
  }
  return { min, max }
}
