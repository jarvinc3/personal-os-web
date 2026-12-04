"use client"

import type { InstitutionDetailSheetParams } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import { AccountSheet, CardBalanceSheet } from "@/src/modules/finance/catalog"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities"

type InstitutionDetailSheetsProps = {
  institutionId: string
  institutions: FinanceInstitution[]
  baseCurrency: string
  display: FinanceMoneyDisplay
  isCash: boolean
  cash: FinanceCashSummary | undefined
  sheets: InstitutionDetailSheetParams
}

/** Account form and card balance sheets of the institution detail. */
export function InstitutionDetailSheets({
  institutionId,
  institutions,
  baseCurrency,
  display,
  isCash,
  cash,
  sheets,
}: InstitutionDetailSheetsProps) {
  return (
    <>
      <AccountSheet
        open={sheets.account.open}
        onOpenChange={sheets.account.setOpen}
        pending={Boolean(sheets.account.sheetId) && !sheets.editingAccount}
        account={sheets.editingAccount}
        institutions={institutions}
        defaultCurrency={baseCurrency}
        defaultInstitutionId={institutionId}
        defaultType={isCash ? "CASH" : "CHECKING"}
        lockType={isCash}
        cash={cash}
      />

      <CardBalanceSheet
        open={sheets.cardBalance.open}
        onOpenChange={sheets.cardBalance.setOpen}
        pending={Boolean(sheets.cardBalance.sheetId) && !sheets.balancingCard}
        card={sheets.balancingCard}
        defaultCurrency={baseCurrency}
        display={display}
      />
    </>
  )
}
