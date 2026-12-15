"use client"

import {
  AccountBalanceSheet,
  AccountSheet,
  type AccountSheetProps,
} from "@/src/modules/finance/catalog"
import type { AccountRowSheetsState } from "@/src/modules/finance/accounts/hooks/use-account-row-sheets"
import { ReconciliationSheet } from "@/src/modules/finance/reconciliation"
import { InstrumentHistorySheet } from "@/src/modules/finance/shared/components/instrument-history-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type AccountRowSheetsProps = {
  sheets: AccountRowSheetsState
  institutions: FinanceInstitution[]
  money: FinanceMoneyDisplay
  baseCurrency: string
  defaultInstitutionId?: string
  defaultType?: AccountSheetProps["defaultType"]
  lockType?: boolean
  cash?: FinanceCashSummary
}

export function AccountRowSheets({
  sheets,
  institutions,
  money,
  baseCurrency,
  defaultInstitutionId,
  defaultType,
  lockType,
  cash,
}: AccountRowSheetsProps) {
  const { historyAccount, reconcilingAccount, balancingAccount } = sheets

  return (
    <>
      <AccountSheet
        open={sheets.account.open}
        onOpenChange={sheets.account.setOpen}
        pending={Boolean(sheets.account.sheetId) && !sheets.editingAccount}
        account={sheets.editingAccount}
        institutions={institutions}
        defaultCurrency={baseCurrency}
        defaultInstitutionId={defaultInstitutionId}
        defaultType={defaultType}
        lockType={lockType}
        cash={cash}
      />
      <AccountBalanceSheet
        open={sheets.accountBalance.open && Boolean(balancingAccount)}
        onOpenChange={sheets.accountBalance.setOpen}
        account={balancingAccount}
        display={money}
      />
      {historyAccount ? (
        <InstrumentHistorySheet
          open={sheets.accountHistory.open}
          onOpenChange={sheets.accountHistory.setOpen}
          target={{ kind: "account", id: historyAccount.id }}
          display={money}
          helpSheetKey={FINANCE_SHEET_KEYS.accountHistory}
        />
      ) : null}
      {reconcilingAccount ? (
        <ReconciliationSheet
          open={sheets.accountReconciliation.open}
          onOpenChange={sheets.accountReconciliation.setOpen}
          target={{
            kind: "account",
            id: reconcilingAccount.id,
            currency: reconcilingAccount.currency,
            name: reconcilingAccount.name,
            balance: reconcilingAccount.balance,
          }}
          display={money}
          helpSheetKey={FINANCE_SHEET_KEYS.accountReconciliation}
        />
      ) : null}
    </>
  )
}
