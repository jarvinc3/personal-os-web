"use client"

import { TransactionDetailFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-facts"
import { TransactionDetailHeader } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-header"
import {
  TransactionDuplicateAlert,
  TransactionPlanningField,
} from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-links"
import { TransactionReversalNotice } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-reversal-notice"
import { TransactionSignalTrace } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-signal-trace"
import { transactionProduct } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionLinkedPlanning } from "@/src/modules/finance/transactions/hooks/use-transaction-detail"

type TransactionDetailSectionsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  account: FinanceAccount | null
  card: FinanceCard | null
  merchant: FinanceMerchant | null
  linkedPlanning: TransactionLinkedPlanning | null
  unlinking: boolean
  merging: boolean
  markingNotDuplicate: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
  onOpenMerge: () => void
  onMarkNotDuplicate: () => void
  onOpenOriginal: (id: string) => void
}

export function TransactionDetailSections({
  transaction,
  display,
  categories,
  accounts,
  cards,
  account,
  card,
  merchant,
  linkedPlanning,
  unlinking,
  merging,
  markingNotDuplicate,
  onOpenLink,
  onOpenUnlink,
  onOpenMerge,
  onMarkNotDuplicate,
  onOpenOriginal,
}: TransactionDetailSectionsProps) {
  const product = transactionProduct({
    transaction,
    account,
    card,
    accounts,
    cards,
  })

  return (
    <div className="flex flex-col gap-4">
      <TransactionDetailHeader
        transaction={transaction}
        display={display}
        categories={categories}
      />

      <TransactionReversalNotice
        transaction={transaction}
        onOpenOriginal={onOpenOriginal}
      />

      <TransactionDuplicateAlert
        transaction={transaction}
        merging={merging}
        markingNotDuplicate={markingNotDuplicate}
        onOpenMerge={onOpenMerge}
        onMarkNotDuplicate={onMarkNotDuplicate}
      />

      <TransactionDetailFacts
        transaction={transaction}
        display={display}
        categories={categories}
        accounts={accounts}
        cards={cards}
        product={product}
        merchant={merchant}
      />

      <TransactionSignalTrace transaction={transaction} />

      {isTransferTransaction(transaction) ? null : (
        <TransactionPlanningField
          transaction={transaction}
          display={display}
          linkedPlanning={linkedPlanning}
          unlinking={unlinking}
          onOpenLink={onOpenLink}
          onOpenUnlink={onOpenUnlink}
        />
      )}
    </div>
  )
}
