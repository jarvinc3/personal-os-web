import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { signedStatementLineAmount } from "@/src/modules/finance/shared/lib/statement-import"

type StatementLineAmount = {
  amount: string
  type: "DEBIT" | "CREDIT"
  currency: string
}

/** Signed amount of a statement line, in the line's own currency. */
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
