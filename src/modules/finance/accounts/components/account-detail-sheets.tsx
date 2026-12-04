"use client"

import {
  AccountBalanceSheet,
  AccountSheet,
} from "@/src/modules/finance/catalog"
import { ReconciliationSheet } from "@/src/modules/finance/reconciliation"
import { InstrumentHistorySheet } from "@/src/modules/finance/shared/components/instrument-history-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities"
import type { AccountDetailSheetParams } from "@/src/modules/finance/accounts/hooks/use-account-detail-sheets"

type AccountDetailSheetsProps = {
  account: FinanceAccount
  institutions: FinanceInstitution[]
  money: FinanceMoneyDisplay
  baseCurrency: string
  sheets: AccountDetailSheetParams
}

/** Form, balance, history and reconciliation sheets of the account. */
export function AccountDetailSheets({
  account,
  institutions,
  money,
  baseCurrency,
  sheets,
}: AccountDetailSheetsProps) {
  return (
    <>
      <AccountSheet
        open={sheets.account.open}
        onOpenChange={sheets.account.setOpen}
        account={account}
        institutions={institutions}
        defaultCurrency={baseCurrency}
      />
      <AccountBalanceSheet
        open={sheets.balance.open}
        onOpenChange={sheets.balance.setOpen}
        account={account}
        display={money}
      />
      <InstrumentHistorySheet
        open={sheets.history.open}
        onOpenChange={sheets.history.setOpen}
        target={{ kind: "account", id: account.id }}
        display={money}
        helpSheetKey={FINANCE_SHEET_KEYS.accountHistory}
      />
      <ReconciliationSheet
        open={sheets.reconciliation.open}
        onOpenChange={sheets.reconciliation.setOpen}
        target={{
          kind: "account",
          id: account.id,
          currency: account.currency,
          name: account.name,
          balance: account.balance,
        }}
        display={money}
        helpSheetKey={FINANCE_SHEET_KEYS.accountReconciliation}
      />
    </>
  )
}
