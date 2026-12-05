import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { signedStatementLineAmount } from "@/src/modules/finance/shared/lib/reconciliation/statement-import"

type StatementLineAmount = {
  amount: string
  type: "DEBIT" | "CREDIT"
  currency: string
}

export function statementLineDisplay(
  display: FinanceMoneyDisplay,
  line: StatementLineAmount
): string {
  return formatFinanceMoney(signedStatementLineAmount(line), {
    ...display,
    currency: line.currency,
    leadingSign: true,
  })
}
