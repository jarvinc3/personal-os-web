import type { components } from "@/src/config/api-contract/api-schema"

type AiSchemas = components["schemas"]

/**
 * El badge lo agrega el back junto a `label` y `prompt`. Mientras el contrato
 * generado no lo incluya, el tipo lo acepta como opcional y la fila cae al
 * `label` cuando falta.
 */
export type ViewSuggestionBadgeKind = "budget_usage" | "budget_limit"

export type ViewSuggestionBadge = {
  kind: ViewSuggestionBadgeKind
  categoryName: string
  percentUsed?: number | null
  limit?: string | number | null
  currency?: string | null
}

export type ViewSuggestion = AiSchemas["ViewSuggestionDto"] & {
  badge?: ViewSuggestionBadge | null
}
export type ViewSuggestionsList = AiSchemas["ViewSuggestionsListDto"]
