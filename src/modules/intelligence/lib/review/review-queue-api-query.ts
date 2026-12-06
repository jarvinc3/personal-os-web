import type { AiReviewStatus } from "@/src/modules/intelligence/types/intelligence.types"

import {
  type ReviewQueueApiQuery,
  type ReviewQueueFilters,
} from "./review-queue-filter-options"

const REVIEWED_STATUSES: readonly AiReviewStatus[] = [
  "CONFIRMED",
  "CORRECTED",
  "REJECTED",
]

export function reviewQueueApiQuery(
  filters: ReviewQueueFilters
): ReviewQueueApiQuery {
  const query: ReviewQueueApiQuery = {}
  if (filters.partition !== "ALL") {
    query.partition = filters.partition
  }
  const statuses = reviewQueueTabStatuses(filters)
  if (statuses) {
    query.status = statuses
  }
  if (filters.sender) {
    query.fromAddress = filters.sender
  }
  if (filters.subject) {
    query.subject = filters.subject
  }
  if (filters.dateFrom) {
    query.dateFrom = filters.dateFrom
  }
  if (filters.dateTo) {
    query.dateTo = filters.dateTo
  }
  if (filters.order !== "OLDEST") {
    query.order = filters.order
  }
  if (filters.uncertain) {
    query.uncertain = true
  }
  if (filters.semanticType !== "ALL") {
    query.semanticType = filters.semanticType
  }
  if (filters.route !== "ALL") {
    query.route = filters.route
  }
  if (filters.confidenceMin !== null) {
    query.confidenceMin = filters.confidenceMin
  }
  if (filters.confidenceMax !== null) {
    query.confidenceMax = filters.confidenceMax
  }
  return query
}

export function reviewQueueApiSearchParams(
  query: ReviewQueueApiQuery
): URLSearchParams {
  const params = new URLSearchParams()
  if (query.partition) {
    params.set("partition", query.partition)
  }
  if (query.status?.length) {
    params.set("status", query.status.join(","))
  }
  if (query.fromAddress) {
    params.set("fromAddress", query.fromAddress)
  }
  if (query.subject) {
    params.set("subject", query.subject)
  }
  if (query.dateFrom) {
    params.set("dateFrom", query.dateFrom)
  }
  if (query.dateTo) {
    params.set("dateTo", query.dateTo)
  }
  if (query.order) {
    params.set("order", query.order)
  }
  if (query.uncertain) {
    params.set("uncertain", "true")
  }
  if (query.semanticType) {
    params.set("semanticType", query.semanticType)
  }
  if (query.route) {
    params.set("route", query.route)
  }
  if (query.confidenceMin !== undefined) {
    params.set("confidenceMin", String(query.confidenceMin))
  }
  if (query.confidenceMax !== undefined) {
    params.set("confidenceMax", String(query.confidenceMax))
  }
  return params
}

/**
 * Estados que se piden al API. Pendientes no manda `status`: el servidor ya
 * devuelve solo lo no verificado, y en Revisados se piden los tres veredictos o
 * el elegido.
 */
export function reviewQueueTabStatuses(
  filters: ReviewQueueFilters
): AiReviewStatus[] | undefined {
  if (filters.tab === "pending") {
    return undefined
  }
  return filters.status === "ALL" ? [...REVIEWED_STATUSES] : [filters.status]
}
