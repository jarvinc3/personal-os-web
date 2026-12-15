"use client"

import type { ReactNode } from "react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { CardProductCompact } from "@/src/modules/finance/shared/components/product-rows/card-product-compact"
import { CardProductFull } from "@/src/modules/finance/shared/components/product-rows/card-product-full"
import { ProductInlineMention } from "@/src/modules/finance/shared/components/product-rows/product-inline-mention"
import { resolveCardDisplayBalances } from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"

type CardProductRowProps = {
  card: FinanceCard
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  onPress?: () => void
  href?: string
  disabled?: boolean
  /** Ring and check mark while the card is picked in a selector. */
  selected?: boolean
  /** Extra line under the type, such as the billing day. */
  trailingNote?: string
  /** Proyección: reemplaza el monto y su etiqueta en la compacta. */
  balance?: { amount: ReactNode; label: string }
  /** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
  variant?: "full" | "compact" | "inline"
}

export function CardProductRow({
  card,
  accounts,
  display,
  onPress,
  href,
  disabled = false,
  selected = false,
  trailingNote,
  balance,
  variant = "full",
}: CardProductRowProps) {
  const balances = resolveCardDisplayBalances(card, accounts)

  if (variant === "inline") {
    return (
      <ProductInlineMention href={href} disabled={disabled} onPress={onPress}>
        <BrandLogo
          name={card.institutionName}
          logoUrl={card.institutionLogoUrl}
          size={20}
          className="shrink-0"
        />
        <span className="min-w-0 truncate text-sm font-medium">
          {card.name}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          •••• {card.lastFour ?? "····"}
        </span>
      </ProductInlineMention>
    )
  }

  if (variant === "compact") {
    return (
      <CardProductCompact
        card={card}
        display={display}
        balances={balances}
        onPress={onPress}
        href={href}
        disabled={disabled}
        selected={selected}
        trailingNote={trailingNote}
        balance={balance}
      />
    )
  }

  return (
    <CardProductFull
      card={card}
      display={display}
      balances={balances}
      onPress={onPress}
      href={href}
      disabled={disabled}
      style={card.color ? { backgroundColor: card.color } : undefined}
    />
  )
}
