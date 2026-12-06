import {
  ROUTE_LABELS,
  SEMANTIC_TYPE_LABELS,
} from "@/src/modules/intelligence/lib/review/review-labels"
import {
  formatReviewDay,
  type ActiveReviewFilter,
  type ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"

const PARTITION_LABELS: Record<
  Exclude<ReviewQueueFilters["partition"], "ALL">,
  string
> = {
  TRAIN: "Entrenamiento",
  VALIDATION: "Validación",
  HOLDOUT: "Holdout",
}

const STATUS_LABELS: Record<
  Exclude<ReviewQueueFilters["status"], "ALL">,
  string
> = {
  CONFIRMED: "confirmado",
  CORRECTED: "corregido",
  REJECTED: "rechazado",
}

export function describeActiveFilters(
  activeFilters: ActiveReviewFilter[],
  locale: string
): string {
  const parts = activeFilters.map((filter) =>
    describeActiveFilter(filter, locale)
  )
  return `Filtros activos: ${parts.join(" · ")}`
}

export function describeActiveFilter(
  filter: ActiveReviewFilter,
  locale: string
): string {
  switch (filter.kind) {
    case "subject":
      return `Asunto: ${filter.value}`
    case "sender":
      return `Remitente: ${filter.value}`
    case "dateFrom":
      return `Desde ${formatReviewDay(filter.value, locale)}`
    case "dateTo":
      return `Hasta ${formatReviewDay(filter.value, locale)}`
    case "order":
      return filter.value === "IMPACT"
        ? "Mayor impacto"
        : "Más recientes primero"
    case "semanticType":
      return `Tipo: ${SEMANTIC_TYPE_LABELS[filter.value]}`
    case "route":
      return `Dominio: ${ROUTE_LABELS[filter.value]}`
    case "confidenceMin":
      return `Confianza ≥ ${Math.round(filter.value * 100)} %`
    case "confidenceMax":
      return `Confianza ≤ ${Math.round(filter.value * 100)} %`
    case "partition":
      return `Conjunto: ${PARTITION_LABELS[filter.value]}`
    case "status":
      return `Estado: ${STATUS_LABELS[filter.value]}`
    case "uncertain":
      return "Solo inciertos"
  }
}
