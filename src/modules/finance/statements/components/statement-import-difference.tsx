import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { Checkbox } from "@/src/shared/components/ui/checkbox"

type StatementImportDifferenceProps = {
  difference: string
  display: FinanceMoneyDisplay
  hasAdjustment: boolean
  adjust: boolean
  onAdjustChange: (adjust: boolean) => void
}

/** Balance difference between the statement and the app, with its adjustment. */
export function StatementImportDifference({
  difference,
  display,
  hasAdjustment,
  adjust,
  onAdjustChange,
}: StatementImportDifferenceProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div>
        <p className="text-sm text-muted-foreground">Diferencia de saldo</p>
        <p className="text-xl font-semibold tabular-nums">
          {formatFinanceMoney(difference, display)}
        </p>
      </div>
      {hasAdjustment ? (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={adjust}
            onCheckedChange={(value) => onAdjustChange(value === true)}
          />
          Ajustar la diferencia exacta
        </label>
      ) : (
        <p className="text-sm text-muted-foreground">
          La diferencia ya es cero.
        </p>
      )}
    </div>
  )
}
