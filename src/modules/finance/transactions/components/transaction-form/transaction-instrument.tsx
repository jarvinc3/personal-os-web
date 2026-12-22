import {
  BrandLogoStack,
  type BrandLogoStackItem,
} from "@/src/modules/finance/shared/components/brand-logo-stack"
import { transactionInstrumentLabel } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { ReactNode } from "react"

type TransactionInstrumentProps = {
  transaction: FinanceTransaction
  /** Small text after the instrument name, such as the hour. */
  suffix?: ReactNode
}

export function TransactionInstrument({
  transaction,
  suffix,
}: TransactionInstrumentProps) {
  const label = transactionInstrumentLabel(transaction)
  if (!label) {
    return null
  }

  const name = transaction.accountName ?? transaction.cardName ?? label
  const networkLogos: BrandLogoStackItem[] = transaction.cardId
    ? [
        {
          kind: "network",
          network: transaction.network,
          logoUrl: transaction.networkLogoUrl,
        },
      ]
    : []
  const logos: BrandLogoStackItem[] = [
    {
      kind: "brand",
      name,
      logoUrl: transaction.institutionLogoUrl,
    },
    ...networkLogos,
  ]

  return (
    <span className="flex w-full min-w-0 items-center gap-2">
      <BrandLogoStack logos={logos} size={16} logoClassName="text-[0.5rem]" />
      <span className="min-w-0 truncate">{label}</span>
      {suffix ? <span className="shrink-0">{suffix}</span> : null}
    </span>
  )
}
