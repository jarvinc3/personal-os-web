"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { FactRow } from "@/src/modules/finance/transactions/components/transaction-detail/fact-row"
import { TransactionDetailFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-facts"
import { TransactionDetailHeader } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-header"
import {
  TransactionDetailLinks,
  TransactionDuplicateAlert,
} from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-links"
import { TransactionReversalNotice } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-reversal-notice"
import { TransactionSignalTrace } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-signal-trace"
import { transactionProduct } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"

type TransactionDetailSectionsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  account: FinanceAccount | null
  card: FinanceCard | null
  merchant: FinanceMerchant | null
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

      {product?.kind === "card" ? (
        <CardProductRow
          card={product.card}
          accounts={accounts}
          display={display}
          variant="compact"
          href={product.href}
        />
      ) : null}

      {product?.kind === "account" ? (
        <AccountProductRow
          account={product.account}
          display={display}
          variant="compact"
          href={product.href}
        />
      ) : null}

      {product?.kind === "name" ? (
        <FactRow label={product.label} value={product.name} isLast />
      ) : null}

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
        merchant={merchant}
      />

      <TransactionDetailLinks
        transaction={transaction}
        unlinking={unlinking}
        onOpenLink={onOpenLink}
        onOpenUnlink={onOpenUnlink}
      />

      <TransactionSignalTrace transaction={transaction} />
    </div>
  )
}
