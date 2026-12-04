import { canRegisterReceivablePayment } from "@/src/modules/finance/receivables/lib/receivable-payment-form"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning-lists"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type ReceivableDetailViewInput = {
  receivable: FinanceReceivable | null
  display: FinanceMoneyDisplay
}

export type ReceivableDetailView = {
  money: FinanceMoneyDisplay
  progress: number
  outstanding: number
  canRegisterPayment: boolean
  title: string
  backHref: string
}

/** Derived values of the receivable detail: money, progress and outstanding. */
export function buildReceivableDetailView({
  receivable,
  display,
}: ReceivableDetailViewInput): ReceivableDetailView {
  if (!receivable) {
    return {
      money: display,
      progress: 0,
      outstanding: 0,
      canRegisterPayment: false,
      title: "Cobro",
      backHref: APP_ROUTES.app.financePlanning,
    }
  }

  const outstanding =
    (parseFinanceMoney(receivable.amount) ?? 0) -
    (parseFinanceMoney(receivable.paidAmount) ?? 0)

  return {
    money: { ...display, currency: receivable.currency },
    progress: Math.min(
      100,
      Math.max(0, amountRatioPct(receivable.paidAmount, receivable.amount) ?? 0)
    ),
    outstanding,
    canRegisterPayment: canRegisterReceivablePayment(receivable.status),
    title: receivable.debtorName,
    backHref: APP_ROUTES.app.financePlanning,
  }
}
