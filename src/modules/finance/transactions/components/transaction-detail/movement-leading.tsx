"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement-type-mark"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

type MovementLeadingProps = {
  transaction: FinanceTransaction
  icon: string | undefined
  isTransfer: boolean
  sign: "+" | "−" | null
  title: string
  size: number
}

/** Logo del comercio, emoji de la categoría o marca del tipo de movimiento. */
export function MovementLeading({
  transaction,
  icon,
  isTransfer,
  sign,
  title,
  size,
}: MovementLeadingProps) {
  const emojiClassName = size >= 22 ? "text-base" : "text-sm"

  if (transaction.merchantLogoUrl) {
    return (
      <BrandLogo
        name={title}
        logoUrl={transaction.merchantLogoUrl}
        size={size}
      />
    )
  }
  if (icon) {
    return (
      <span className={emojiClassName} aria-hidden>
        {icon}
      </span>
    )
  }
  return (
    <MovementTypeMark
      type={transaction.type}
      isTransfer={isTransfer}
      sign={sign}
      size={size}
    />
  )
}
