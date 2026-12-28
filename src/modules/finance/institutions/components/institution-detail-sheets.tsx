"use client"

import { AccountRowSheets } from "@/src/modules/finance/accounts"
import { CardRowSheets } from "@/src/modules/finance/cards"
import type { InstitutionDetailSheetParams } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { defaultAccountTypeForInstitution } from "@/src/modules/finance/shared/lib/accounts/account-number-policy"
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
  institutionType?: FinanceInstitution["type"]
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
  institutionType,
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
        defaultType={
          isCash ? "CASH" : defaultAccountTypeForInstitution(institutionType)
        }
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
