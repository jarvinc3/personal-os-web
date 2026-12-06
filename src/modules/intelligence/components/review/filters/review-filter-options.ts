import {
  ROUTE_LABELS,
  SEMANTIC_TYPE_LABELS,
} from "@/src/modules/intelligence/lib/review/review-labels"
import {
  REVIEW_QUEUE_PARTITION_FILTERS,
  REVIEW_QUEUE_ROUTE_FILTERS,
  REVIEW_QUEUE_SEMANTIC_TYPE_FILTERS,
  REVIEW_QUEUE_STATUS_FILTERS,
  type ReviewQueueOrderFilter,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"
import {
  ArrowDownWideNarrowIcon,
  ArrowUpNarrowWideIcon,
  SparklesIcon,
} from "lucide-react"

export const REVIEW_ORDER_OPTIONS: {
  value: ReviewQueueOrderFilter
  label: string
  icon: typeof ArrowDownWideNarrowIcon
}[] = [
  { value: "OLDEST", label: "Más antiguos", icon: ArrowUpNarrowWideIcon },
  { value: "NEWEST", label: "Más recientes", icon: ArrowDownWideNarrowIcon },
  { value: "IMPACT", label: "Mayor impacto", icon: SparklesIcon },
]

export const REVIEW_STATUS_OPTIONS = REVIEW_QUEUE_STATUS_FILTERS.map(
  (value) => ({
    value,
    label:
      value === "ALL"
        ? "Todos"
        : value === "CONFIRMED"
          ? "Confirmados"
          : value === "CORRECTED"
            ? "Corregidos"
            : "Rechazados",
  })
)

export const REVIEW_PARTITION_OPTIONS = REVIEW_QUEUE_PARTITION_FILTERS.map(
  (value) => ({
    value,
    label:
      value === "ALL"
        ? "Todas"
        : value === "TRAIN"
          ? "Entrenamiento"
          : value === "VALIDATION"
            ? "Validación"
            : "Holdout",
  })
)

export const REVIEW_SEMANTIC_TYPE_OPTIONS =
  REVIEW_QUEUE_SEMANTIC_TYPE_FILTERS.map((value) => ({
    value,
    label: value === "ALL" ? "Todos los tipos" : SEMANTIC_TYPE_LABELS[value],
  }))

export const REVIEW_ROUTE_OPTIONS = REVIEW_QUEUE_ROUTE_FILTERS.map((value) => ({
  value,
  label: value === "ALL" ? "Todos los dominios" : ROUTE_LABELS[value],
}))
