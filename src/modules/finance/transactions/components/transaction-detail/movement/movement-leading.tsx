"use client"

import type { ReactNode } from "react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-type-mark"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

/** Hueco interior del círculo de 40 px con borde de 2 px. */
const SURFACE_LOGO_SIZE = 36

type MovementLeadingProps = {
  transaction: FinanceTransaction
  icon: string | undefined
  isTransfer: boolean
  sign: "+" | "−" | null
  title: string
  size: number
  /** `surface` encierra la marca en el círculo del color del tipo. */
  variant?: "plain" | "surface"
}

function leadingContent({
  transaction,
  icon,
  title,
  size,
  variant,
}: MovementLeadingProps): ReactNode {
  if (transaction.merchantLogoUrl) {
    return (
      <BrandLogo
        name={title}
        logoUrl={transaction.merchantLogoUrl}
        size={variant === "surface" ? SURFACE_LOGO_SIZE : size}
      />
    )
  }
  if (icon) {
    return (
      <span className={size >= 22 ? "text-base" : "text-sm"} aria-hidden>
        {icon}
      </span>
    )
  }
  return undefined
}

export function MovementLeading(props: MovementLeadingProps) {
  const { transaction, isTransfer, sign, size, variant = "plain" } = props
  const content = leadingContent(props)
  if (content && variant === "plain") {
    return content
  }
  return (
    <MovementTypeMark
      type={transaction.type}
      isTransfer={isTransfer}
      sign={sign}
      size={size}
      variant={variant}
    >
      {content}
    </MovementTypeMark>
  )
}
