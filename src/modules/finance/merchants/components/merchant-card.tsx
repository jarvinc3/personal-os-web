"use client"

import type { CSSProperties, ReactNode } from "react"

import { MerchantCompactCard } from "@/src/modules/finance/merchants/components/merchant-compact-card"
import { MerchantFullCard } from "@/src/modules/finance/merchants/components/merchant-full-card"
import { MerchantInlineCard } from "@/src/modules/finance/merchants/components/merchant-inline-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

export type MerchantCardCategory = {
  name: string
  icon: string | null
  color: string | null
}

/** What the card paints of a merchant; `FinanceMerchant` satisfies it whole. */
export type MerchantCardSource = {
  name: string
  logoUrl: string | null
  aliases?: string[]
  monthSpend?: string
  monthMovements?: number
}

type MerchantCardProps = {
  merchant: MerchantCardSource
  category?: MerchantCardCategory | null
  display: FinanceMoneyDisplay
  variant?: "full" | "compact" | "inline"
  /** The detail header shows a larger logo and the aliases. */
  size?: "list" | "header"
  /** The back found other merchants that may be the same one. */
  duplicate?: boolean
  /** The app chose the category, so it carries the «Sugerida» badge. */
  suggested?: boolean
  selected?: boolean
  disabled?: boolean
  href?: string
  onPress?: () => void
  /** Bajo la compacta: el contexto y la acción de un recurrente confirmable. */
  footer?: ReactNode
}

/** Card de comercio: tintada con el color de su categoría (#281). */
export function MerchantCard({
  merchant,
  category = null,
  display,
  variant = "full",
  size = "list",
  duplicate = false,
  suggested = false,
  selected = false,
  disabled = false,
  href,
  onPress,
  footer,
}: MerchantCardProps) {
  const tint = category?.color ?? null
  const tintStyle: CSSProperties | undefined = tint
    ? { backgroundColor: `color-mix(in srgb, ${tint} 10%, var(--card))` }
    : undefined

  if (variant === "inline") {
    return (
      <MerchantInlineCard
        merchant={merchant}
        category={category}
        href={href}
        disabled={disabled}
        onPress={onPress}
      />
    )
  }

  if (variant === "compact") {
    return (
      <MerchantCompactCard
        merchant={merchant}
        category={category}
        tintStyle={tintStyle}
        duplicate={duplicate}
        selected={selected}
        disabled={disabled}
        href={href}
        onPress={onPress}
        footer={footer}
      />
    )
  }

  return (
    <MerchantFullCard
      merchant={merchant}
      category={category}
      display={display}
      tintStyle={tintStyle}
      size={size}
      duplicate={duplicate}
      suggested={suggested}
      selected={selected}
      disabled={disabled}
      href={href}
      onPress={onPress}
    />
  )
}
