/** Opciones, tipos y valores por defecto de los filtros de la cola de revisión. */
import type { AiReviewStatus } from "@/src/modules/intelligence/types/intelligence.types"

export const REVIEW_QUEUE_TABS = ["pending", "reviewed"] as const

export type ReviewQueueTab = (typeof REVIEW_QUEUE_TABS)[number]

export const REVIEW_QUEUE_STATUS_FILTERS = [
  "ALL",
  "CONFIRMED",
  "CORRECTED",
  "REJECTED",
] as const

export type ReviewQueueStatusFilter =
  (typeof REVIEW_QUEUE_STATUS_FILTERS)[number]

export const REVIEW_QUEUE_ORDER_FILTERS = [
  "OLDEST",
  "NEWEST",
  "IMPACT",
] as const

export type ReviewQueueOrderFilter = (typeof REVIEW_QUEUE_ORDER_FILTERS)[number]

export const REVIEW_QUEUE_SEMANTIC_TYPE_FILTERS = [
  "ALL",
  "FIN_TRANSACTION",
  "PURCHASE_RECEIPT",
  "SUBSCRIPTION_BILLING",
  "FIN_STATEMENT_NOTICE",
  "FIN_ACCOUNT_NOTICE",
  "SECURITY_OTP",
  "SECURITY_ALERT",
  "TECH_NOTIFICATION",
  "JOB",
  "CALENDAR_EVENT",
  "MARKETING",
  "SOCIAL",
  "OTHER",
] as const

export type ReviewQueueSemanticTypeFilter =
  (typeof REVIEW_QUEUE_SEMANTIC_TYPE_FILTERS)[number]

export const REVIEW_QUEUE_ROUTE_FILTERS = [
  "ALL",
  "FINANCE",
  "SUBSCRIPTIONS",
  "CALENDAR",
  "SECURITY",
] as const

export type ReviewQueueRouteFilter = (typeof REVIEW_QUEUE_ROUTE_FILTERS)[number]

export const REVIEW_QUEUE_PARTITION_FILTERS = [
  "ALL",
  "TRAIN",
  "VALIDATION",
  "HOLDOUT",
] as const

export type ReviewQueuePartitionFilter =
  (typeof REVIEW_QUEUE_PARTITION_FILTERS)[number]

export type ReviewQueueFilters = {
  /** Pestaña: pendientes o ya verificados. */
  tab: ReviewQueueTab
  status: ReviewQueueStatusFilter
  order: ReviewQueueOrderFilter
  partition: ReviewQueuePartitionFilter
  subject: string
  sender: string
  semanticType: ReviewQueueSemanticTypeFilter
  route: ReviewQueueRouteFilter
  confidenceMin: number | null
  confidenceMax: number | null
  /** Día `YYYY-MM-DD`, completo en la zona del perfil. */
  dateFrom: string
  dateTo: string
  uncertain: boolean
}

/** Parámetros del contrato de `GET /intelligence/review-queue` (back #219). */
export type ReviewQueueApiQuery = {
  partition?: Exclude<ReviewQueuePartitionFilter, "ALL">
  status?: AiReviewStatus[]
  fromAddress?: string
  subject?: string
  dateFrom?: string
  dateTo?: string
  order?: ReviewQueueOrderFilter
  uncertain?: boolean
  semanticType?: Exclude<ReviewQueueSemanticTypeFilter, "ALL">
  route?: Exclude<ReviewQueueRouteFilter, "ALL">
  confidenceMin?: number
  confidenceMax?: number
}

export type ActiveReviewFilter =
  | { kind: "subject"; value: string }
  | { kind: "sender"; value: string }
  | { kind: "dateFrom"; value: string }
  | { kind: "dateTo"; value: string }
  | { kind: "order"; value: "NEWEST" }
  | { kind: "order"; value: "IMPACT" }
  | {
      kind: "semanticType"
      value: Exclude<ReviewQueueSemanticTypeFilter, "ALL">
    }
  | { kind: "route"; value: Exclude<ReviewQueueRouteFilter, "ALL"> }
  | { kind: "confidenceMin"; value: number }
  | { kind: "confidenceMax"; value: number }
  | { kind: "partition"; value: Exclude<ReviewQueuePartitionFilter, "ALL"> }
  | { kind: "status"; value: Exclude<ReviewQueueStatusFilter, "ALL"> }
  | { kind: "uncertain" }

export const REVIEW_QUEUE_FILTER_KEYS = {
  tab: "queue",
  status: "status",
  order: "order",
  partition: "partition",
  subject: "q",
  sender: "sender",
  dateFrom: "from",
  dateTo: "to",
  uncertain: "uncertain",
  semanticType: "semanticType",
  route: "route",
  confidenceMin: "confidenceMin",
  confidenceMax: "confidenceMax",
} as const

export const REVIEW_QUEUE_FILTER_DEFAULTS: ReviewQueueFilters = {
  tab: "pending",
  status: "ALL",
  order: "OLDEST",
  partition: "ALL",
  subject: "",
  sender: "",
  semanticType: "ALL",
  route: "ALL",
  confidenceMin: null,
  confidenceMax: null,
  dateFrom: "",
  dateTo: "",
  uncertain: false,
}

// Límites del DTO del backend (#219): un valor más largo se recorta antes de
// viajar para no provocar un 400 desde la URL.
export const SUBJECT_MAX_LENGTH = 200

export const SENDER_MAX_LENGTH = 320

export function isReviewQueueTab(
  value: string | undefined
): value is ReviewQueueTab {
  return REVIEW_QUEUE_TABS.some((tab) => tab === value)
}

export function isReviewQueueStatusFilter(
  value: string | undefined
): value is ReviewQueueStatusFilter {
  return REVIEW_QUEUE_STATUS_FILTERS.some((status) => status === value)
}

export function isReviewQueuePartitionFilter(
  value: string | undefined
): value is ReviewQueuePartitionFilter {
  return REVIEW_QUEUE_PARTITION_FILTERS.some((option) => option === value)
}

export function isReviewQueueSemanticTypeFilter(
  value: string | undefined
): value is ReviewQueueSemanticTypeFilter {
  return REVIEW_QUEUE_SEMANTIC_TYPE_FILTERS.some((option) => option === value)
}

export function isReviewQueueRouteFilter(
  value: string | undefined
): value is ReviewQueueRouteFilter {
  return REVIEW_QUEUE_ROUTE_FILTERS.some((option) => option === value)
}

export function isReviewQueueOrderFilter(
  value: string | undefined
): value is ReviewQueueOrderFilter {
  return REVIEW_QUEUE_ORDER_FILTERS.some((option) => option === value)
}
