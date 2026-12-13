import type { WeeklySummary } from "@/src/modules/finance/dashboard/hooks/use-weekly-summary"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

/**
 * Lo que pinta el resumen semanal de Inicio. Un fallo no es «sin datos»: la
 * sección avisa y deja reintentar en vez de desaparecer.
 */
export type HomeWeeklySummaryView =
  | { kind: "error"; message: string }
  | { kind: "loading" }
  | { kind: "ready"; summary: WeeklySummary; display: FinanceMoneyDisplay }

type HomeWeeklySummaryInput = {
  error: unknown
  summary: WeeklySummary | undefined
  display: FinanceMoneyDisplay | null
}

export function homeWeeklySummaryView({
  error,
  summary,
  display,
}: HomeWeeklySummaryInput): HomeWeeklySummaryView {
  if (error) {
    return { kind: "error", message: financeLoadErrorMessage(error) }
  }

  if (!summary || !display) {
    return { kind: "loading" }
  }

  return { kind: "ready", summary, display }
}
