import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { shouldShowViewSuggestions } from "@/src/modules/intelligence/lib/suggestions/view-suggestions-visibility"

/** Cambia los segmentos dinámicos por un id cualquiera. */
function concreteRoute(route: string): string {
  return route.replace(/\[[^\]]+\]/g, "abc123")
}

const INCLUDED_ROUTES = [
  "/finance/bank-charges",
  "/finance/budgets/[budgetId]",
  "/finance/cash/[accountId]",
  "/finance/categories",
  "/finance/imports/review",
  "/finance/institutions/[institutionId]",
  "/finance/institutions/[institutionId]/accounts/[accountId]",
  "/finance/institutions/[institutionId]/cards/[cardId]",
  "/finance/loans/[loanId]",
  "/finance/merchants",
  "/finance/merchants/[merchantId]",
  "/finance/products/email-proposals",
  "/finance/receivables/[receivableId]",
  "/finance/recycle-bin",
  "/finance/savings-goals/[goalId]",
  "/finance/statement-imports/[importId]",
  "/finance/subscriptions/[subscriptionId]",
  "/finance/transactions/[transactionId]",
  "/finance/wealth",
  "/finance/transactions",
  "/finance/planning",
  "/finance/subscriptions",
  "/finance/products",
  "/home",
  "/agenda",
  "/projects",
  "/health",
  "/keep-awake",
  "/intelligence",
  "/intelligence/knowledge",
  "/notifications",
  "/help",
  "/help/faq",
  "/help/glossary",
  "/help/guides",
  "/help/guides/[slug]",
] as const

const EXCLUDED_ROUTES = [
  "/finance/cards/new",
  "/finance/cards/[cardId]/edit",
  "/finance/institutions/new",
  "/finance/institutions/[institutionId]/edit",
  "/finance/loans/new",
  "/finance/loans/[loanId]/edit",
  "/finance/transactions/new",
  "/finance/transactions/[transactionId]/edit",
  "/finance/transfers/new",
  "/finance/transfers/[transferId]/edit",
  "/finance/products/email-proposals/[proposalId]/approve",
  "/settings",
  "/settings/account",
  "/settings/agenda",
  "/settings/ai",
  "/settings/appearance",
  "/settings/appearance/cards",
  "/settings/appearance/cards/[entity]",
  "/settings/appearance/charts",
  "/settings/appearance/charts/[type]",
  "/settings/appearance/components",
  "/settings/appearance/components/[section]",
  "/settings/appearance/components/[section]/[component]",
  "/settings/architecture",
  "/settings/finance",
  "/settings/finance/currencies",
  "/settings/health",
  "/settings/notifications",
  "/settings/privacy",
  "/settings/projects",
  "/settings/regional",
  "/settings/subscriptions",
  "/settings/usage",
  "/settings/wipe-data",
  "/intelligence/admin/knowledge",
  "/intelligence/admin/roles",
] as const

describe("shouldShowViewSuggestions", () => {
  it("muestra la fila en las vistas principales incluidas", () => {
    for (const route of INCLUDED_ROUTES) {
      assert.equal(
        shouldShowViewSuggestions(concreteRoute(route)),
        true,
        `${route} debe mostrar la fila`
      )
    }
  })

  it("no muestra la fila en formularios, aprobación, Ajustes ni administración", () => {
    for (const route of EXCLUDED_ROUTES) {
      assert.equal(
        shouldShowViewSuggestions(concreteRoute(route)),
        false,
        `${route} no debe mostrar la fila`
      )
    }
  })

  it("ignora la barra final y la query de la ruta", () => {
    assert.equal(shouldShowViewSuggestions("/home/?tab=resumen"), true)
    assert.equal(shouldShowViewSuggestions("/settings/ai/?tab=modelo"), false)
    assert.equal(shouldShowViewSuggestions("/finance/cards/new/"), false)
  })
})
