"use client"

import { IrregularitiesSection } from "@/src/modules/finance/integrity"
import { ReconciliationsSection } from "@/src/modules/finance/reconciliation"
import { StatementImportButton } from "@/src/modules/finance/shared/components/statement-import-button"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger-payloads"
import { FinanceInstrumentMovements } from "@/src/modules/finance/transactions"
import type { FinanceMovementsSource } from "@/src/modules/finance/transactions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities"
import { financeTransactionNewHref } from "@/src/shared/constants/app-routes"
import { useRouter } from "next/navigation"

type AccountDetailSectionsProps = {
  accountId: string
  enabled: boolean
  money: FinanceMoneyDisplay
  pathname: string
  movementSources: readonly FinanceMovementsSource[]
  drifts: readonly FinanceBalanceDrift[]
  reconciliations: readonly FinanceReconciliationStatusItem[]
  recalculatePending: boolean
  onRecalculate: (drift: FinanceBalanceDrift) => void
}

/** Irregularities, movements, import and reconciliations of the account. */
export function AccountDetailSections({
  accountId,
  enabled,
  money,
  pathname,
  movementSources,
  drifts,
  reconciliations,
  recalculatePending,
  onRecalculate,
}: AccountDetailSectionsProps) {
  const router = useRouter()

  return (
    <div className="mx-4 -mt-4 flex flex-col gap-3 rounded-3xl bg-background">
      <IrregularitiesSection
        drifts={drifts}
        reconciliationItems={reconciliations}
        display={money}
        driftHref={() => null}
        reconciliationHref={() =>
          `${pathname}?sheet=${FINANCE_SHEET_KEYS.accountReconciliation}`
        }
        recalculatePending={recalculatePending}
        onRecalculate={onRecalculate}
      />
      <FinanceInstrumentMovements
        enabled={enabled}
        display={money}
        sources={movementSources}
        emptyLabel="Sin movimientos"
        emptyDescription="Registra un gasto o un ingreso de esta cuenta."
        createLabel="Movimiento"
        onCreate={() =>
          router.push(
            financeTransactionNewHref({
              type: "DEBIT",
              destination: encodeLedgerTarget("account", accountId),
              returnTo: pathname,
            })
          )
        }
      />
      <StatementImportButton accountId={accountId} className="w-full" />
      <ReconciliationsSection
        enabled={enabled}
        target={{ accountId }}
        display={money}
      />
    </div>
  )
}
