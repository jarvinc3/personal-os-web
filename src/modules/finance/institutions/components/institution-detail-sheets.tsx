"use client"

import { AccountRowSheets } from "@/src/modules/finance/accounts"
import { CardRowSheets } from "@/src/modules/finance/cards"
import type { InstitutionDetailSheetParams } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type InstitutionDetailSheetsProps = {
  institutionId: string
  institutions: FinanceInstitution[]
  accounts: readonly FinanceAccount[]
  baseCurrency: string
  display: FinanceMoneyDisplay
  isCash: boolean
  cash: FinanceCashSummary | undefined
  sheets: InstitutionDetailSheetParams
}

export function InstitutionDetailSheets({
  institutionId,
  institutions,
  accounts,
  baseCurrency,
  display,
  isCash,
  cash,
  sheets,
}: InstitutionDetailSheetsProps) {
  return (
    <>
      <AccountRowSheets
        sheets={sheets.accountSheets}
        institutions={institutions}
        money={display}
        baseCurrency={baseCurrency}
        defaultInstitutionId={institutionId}
        defaultType={isCash ? "CASH" : "CHECKING"}
        lockType={isCash}
        cash={cash}
      />
      <CardRowSheets
        sheets={sheets.cardSheets}
        accounts={accounts}
        money={display}
        defaultCurrency={baseCurrency}
      />
    </>
  )
}
