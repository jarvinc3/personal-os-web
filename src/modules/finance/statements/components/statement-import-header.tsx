import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceStatementImport } from "@/src/modules/finance/shared/types/entities.types"

type StatementImportHeaderProps = {
  statement: FinanceStatementImport
  display: FinanceMoneyDisplay
}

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
            <Money value={statement.header.previousBalance} display={money} />
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Saldo al corte</p>
          <p className="tabular-nums">
            <Money value={statement.header.closingBalance} display={money} />
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Pago mínimo</p>
          <p className="tabular-nums">
            <Money value={statement.header.minimumPayment} display={money} />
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
