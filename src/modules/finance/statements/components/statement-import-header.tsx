import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger-form"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type { FinanceStatementImport } from "@/src/modules/finance/shared/types/entities"

type StatementImportHeaderProps = {
  statement: FinanceStatementImport
  display: FinanceMoneyDisplay
}

/** Period and balances read from the statement. */
export function StatementImportHeader({
  statement,
  display,
}: StatementImportHeaderProps) {
  const money = { ...display, currency: statement.header.currency }
  const period =
    statement.header.periodStart && statement.header.periodEnd
      ? `${formatCalendarDate(statement.header.periodStart, display.locale)} — ${formatCalendarDate(
          statement.header.periodEnd,
          display.locale
        )}`
      : "Periodo no leído"

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{statement.target.name}</p>
      <p className="font-semibold">{period}</p>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-muted-foreground">Saldo anterior</p>
          <p className="tabular-nums">
            {formatFinanceMoney(statement.header.previousBalance, money)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Saldo al corte</p>
          <p className="tabular-nums">
            {formatFinanceMoney(statement.header.closingBalance, money)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Pago mínimo</p>
          <p className="tabular-nums">
            {formatFinanceMoney(statement.header.minimumPayment, money)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Fecha límite</p>
          <p>
            {statement.header.dueDate
              ? formatCalendarDate(statement.header.dueDate, display.locale)
              : "—"}
          </p>
        </div>
      </div>
    </div>
  )
}
