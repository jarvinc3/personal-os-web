import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

type FormatLimit = (limit: string, currency: string) => string

/** Un decimal como máximo y sin ceros de relleno: 117, 117.5. */
function formatPercentUsed(percentUsed: number): string {
  const rounded = Number(percentUsed.toFixed(1))
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1)
}

/**
 * Texto del badge con dato real: «Alimentación 117%» o «Tope RD$ 6,500».
 * Sin `badge`, la sugerencia la generó el modelo y se conserva su etiqueta.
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
    return `${badge.categoryName} ${formatPercentUsed(badge.percentUsed)}%`
  }
  return `Tope ${formatLimit(badge.limit, badge.currency)}`
}
