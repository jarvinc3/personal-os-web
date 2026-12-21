"use client"

import { TransactionSummaryFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-summary-facts"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionProduct } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"

type TransactionDetailFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  product: TransactionProduct | null
  merchant: FinanceMerchant | null
  unlinking: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
}

export function TransactionDetailFacts({
  transaction,
  display,
  categories,
  accounts,
  cards,
  product,
  merchant,
  unlinking,
  onOpenLink,
  onOpenUnlink,
}: TransactionDetailFactsProps) {
  return (
    <TransactionSummaryFacts
      transaction={transaction}
      display={display}
      categories={categories}
      accounts={accounts}
      cards={cards}
      product={product}
      merchant={merchant}
      isTransfer={isTransferTransaction(transaction)}
      unlinking={unlinking}
      onOpenLink={onOpenLink}
      onOpenUnlink={onOpenUnlink}
    />
  )
}
