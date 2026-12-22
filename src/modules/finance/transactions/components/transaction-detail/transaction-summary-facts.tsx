"use client"

import { TransactionDetailsFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-details-facts"
import { TransactionTransferDetails } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-transfer-details"
import { DetailField } from "@/src/modules/finance/transactions/components/transaction-detail/detail-field"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatTransactionDate } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionProduct } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ArrowLeftRightIcon, ReceiptIcon } from "lucide-react"

type TransactionSummaryFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  product: TransactionProduct | null
  merchant: FinanceMerchant | null
  isTransfer: boolean
  unlinking: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
}

export function TransactionSummaryFacts({
  transaction,
  display,
  categories,
  accounts,
  cards,
  product,
  merchant,
  isTransfer,
  unlinking,
  onOpenLink,
  onOpenUnlink,
}: TransactionSummaryFactsProps) {
  const description = transaction.description?.trim()
    ? transaction.description
    : "—"
  const notes = transaction.notes?.trim() ? transaction.notes : "Sin notas"

  return (
    <SummarySection
      title="Movimiento"
      icon={isTransfer ? ArrowLeftRightIcon : ReceiptIcon}
    >
      <div className="flex flex-col gap-3 p-1">
        {isTransfer ? (
          <TransactionTransferDetails
            transaction={transaction}
            accounts={accounts}
            cards={cards}
            display={display}
          />
        ) : (
          <TransactionDetailsFacts
            transaction={transaction}
            display={display}
            categories={categories}
            accounts={accounts}
            product={product}
            merchant={merchant}
            unlinking={unlinking}
            onOpenLink={onOpenLink}
            onOpenUnlink={onOpenUnlink}
          />
        )}

        <DetailField label="Fecha">
          <span className="text-sm">
            {formatTransactionDate(transaction.transactionDate, display.locale)}
          </span>
        </DetailField>

        <DetailField label="Descripción">
          <p className="text-sm break-words whitespace-normal">{description}</p>
        </DetailField>

        <DetailField label="Notas">
          <p className="text-sm break-words whitespace-normal">{notes}</p>
        </DetailField>
      </div>
    </SummarySection>
  )
}
