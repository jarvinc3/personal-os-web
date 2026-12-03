import type { components } from "@/src/config/api-contract/api-schema"

type AiSchemas = components["schemas"]

/**
 * `badge` viaja con datos reales en Planificación y falta en las sugerencias
 * que genera el modelo. La forma la publica el contrato del back.
 */
export type ViewSuggestion = AiSchemas["ViewSuggestionDto"]
export type ViewSuggestionBadge = AiSchemas["ViewSuggestionBadgeDto"]
export type ViewSuggestionsList = AiSchemas["ViewSuggestionsListDto"]
