"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import { FactRow } from "@/src/modules/finance/transactions/components/transaction-detail/fact-row"
import { TransactionTransferDetails } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-transfer-details"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionTypeLabel,
  transferOperationLabel,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ArrowLeftRightIcon, ReceiptIcon } from "lucide-react"

type TransactionSummaryFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  isTransfer: boolean
}

export function TransactionSummaryFacts({
  transaction,
  display,
  accounts,
  cards,
  isTransfer,
}: TransactionSummaryFactsProps) {
  return (
    <SummarySection
      title={isTransfer ? transferOperationLabel(transaction) : "Movimiento"}
      icon={isTransfer ? ArrowLeftRightIcon : ReceiptIcon}
    >
      <FactRow label="Tipo" value={transactionTypeLabel(transaction.type)} />
      {isTransfer && transaction.transferToAmount ? (
        <FactRow
          label="Monto recibido"
          value={
            <Money
              value={transaction.transferToAmount}
              display={{
                ...display,
                currency:
                  transaction.transferToCurrency ?? transaction.currency,
              }}
            />
          }
        />
      ) : null}
      <FactRow
        label="En moneda base"
        value={
          <Money value={transaction.amountBaseCurrency} display={display} />
        }
      />
      {isTransfer ? (
        <TransactionTransferDetails
          transaction={transaction}
          accounts={accounts}
          cards={cards}
          display={display}
        />
      ) : null}
      <FactRow
        label="Descripción"
        description={transaction.description ?? "—"}
        isLast
      />
    </SummarySection>
  )
}
