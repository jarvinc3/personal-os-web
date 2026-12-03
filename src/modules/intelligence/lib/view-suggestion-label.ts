import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

type FormatLimit = (limit: string | number, currency: string) => string

/**
 * Texto del badge con dato real: «Alimentación 117%» o «Tope RD$ 6,500».
 * Si el back todavía no manda `badge`, se conserva la etiqueta del modelo.
 */
export function viewSuggestionText(
  suggestion: ViewSuggestion,
  formatLimit: FormatLimit
): string {
  const badge = suggestion.badge
  if (!badge) {
    return suggestion.label
  }
  if (badge.kind === "budget_usage") {
    if (typeof badge.percentUsed !== "number") {
      return suggestion.label
    }
    return `${badge.categoryName} ${Math.round(badge.percentUsed)}%`
  }
  if (badge.limit === null || badge.limit === undefined) {
    return suggestion.label
  }
  return `Tope ${formatLimit(badge.limit, badge.currency ?? "DOP")}`
}
