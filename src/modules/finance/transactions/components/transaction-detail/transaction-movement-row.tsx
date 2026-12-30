"use client"

import type { ReactNode } from "react"

import { MovementInlineMention } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-inline-mention"
import { MovementLeading } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-leading"
import { MovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-row"
import { MovementValue } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-value"
import { transactionMovementModel } from "@/src/modules/finance/transactions/components/transaction-detail/movement/transaction-movement-model"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceInstrumentRef } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"

type TransactionMovementRowProps = {
  transaction: FinanceTransaction
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  partial?: boolean
  paired?: boolean
  showChevron?: boolean
  trailing?: ReactNode
  onPress?: () => void
  href?: string
  /** Account or card the movement is read from; signs transfers from its side. */
  instrument?: FinanceInstrumentRef
  /** Presente mientras la lista elige movimientos; agrega la marca redonda. */
  selection?: { selected: boolean }
  /** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
  variant?: "default" | "compact" | "inline"
}

/**
 * Fila de un movimiento con su categoría, su signo y sus avisos. El modelo se
 * resuelve aparte; aquí solo se elige la variante y se pinta.
 */
export function TransactionMovementRow({
  transaction,
  categories,
  display,
  partial = false,
  paired = false,
  showChevron = false,
  trailing,
  onPress,
  href,
  instrument,
  selection,
  variant = "default",
}: TransactionMovementRowProps) {
  const model = transactionMovementModel({
    transaction,
    categories,
    display,
    instrument,
  })

  if (variant === "inline") {
    return (
      <MovementInlineMention
        transaction={transaction}
        icon={model.icon}
        isTransfer={model.isTransfer}
        sign={model.sign}
        title={model.title}
        isInactive={model.isInactive}
        onPress={onPress}
        href={href}
      />
    )
  }

  return (
    <MovementRow
      accentColor={model.categoryColor}
      fallbackSurface="neutral"
      title={
        model.isInactive ? (
          <span className="opacity-50">{model.title}</span>
        ) : (
          model.title
        )
      }
      description={
        variant === "compact" ? undefined : model.isInactive &&
          model.description ? (
          <span className="opacity-50">{model.description}</span>
        ) : (
          model.description
        )
      }
      leading={
        <span
          className={cn(
            "flex items-center justify-center",
            model.isInactive && "opacity-50"
          )}
        >
          <MovementLeading
            transaction={transaction}
            icon={model.icon}
            isTransfer={model.isTransfer}
            sign={model.sign}
            title={model.title}
            size={variant === "compact" ? 22 : 28}
            variant="surface"
          />
        </span>
      }
      className={variant === "compact" ? "gap-2 p-1.5 pl-2" : undefined}
      value={
        <MovementValue
          transaction={transaction}
          display={display}
          amount={model.side.amount}
          currency={model.side.currency}
          sign={model.sign}
          isTransfer={model.isTransfer}
          rateLabel={model.rateLabel}
          timeLabel={variant === "compact" ? null : model.timeLabel}
          partial={partial}
          paired={paired}
          isInactive={model.isInactive}
          isReversed={model.isReversed}
        />
      }
      trailing={trailing}
      showChevron={showChevron}
      href={href}
      onPress={onPress}
      selection={selection}
    />
  )
}
