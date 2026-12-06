"use client"

import { TransactionDetailsFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-details-facts"
import { TransactionSummaryFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-summary-facts"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions-query"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"

type TransactionDetailFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  account: FinanceAccount | null
  card: FinanceCard | null
  merchant: FinanceMerchant | null
}

/** Datos del detalle de un movimiento: resumen y detalles, o solo el resumen. */
export function TransactionDetailFacts({
  transaction,
  display,
  categories,
  accounts,
  cards,
  account,
  card,
  merchant,
}: TransactionDetailFactsProps) {
  const isTransfer = isTransferTransaction(transaction)

  return (
    <div className="flex flex-col gap-4">
      <TransactionSummaryFacts
        transaction={transaction}
        display={display}
        accounts={accounts}
        cards={cards}
        isTransfer={isTransfer}
      />
      {isTransfer ? null : (
        <TransactionDetailsFacts
          transaction={transaction}
          display={display}
          categories={categories}
          accounts={accounts}
          cards={cards}
          account={account}
          card={card}
          merchant={merchant}
        />
      )}
    </div>
  )
}
