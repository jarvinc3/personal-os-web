"use client"

import type { ReactNode } from "react"
import { CheckIcon } from "lucide-react"

import { BrandLogoStack } from "@/src/modules/finance/shared/components/brand-logo-stack"
import { EntitySurface } from "@/src/modules/finance/shared/components/entity-surface"
import { Money } from "@/src/modules/finance/shared/components/money"
import { InUseLock } from "@/src/modules/finance/shared/components/product-rows/in-use-lock"
import { ProductRowFrame } from "@/src/modules/finance/shared/components/product-rows/product-row-frame"
import { FINANCE_CARD_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import {
  cardDisplayAmount,
  resolveCardDisplayBalances,
} from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export type CardBalances = ReturnType<typeof resolveCardDisplayBalances>

export function CardProductCompact({
  card,
  display,
  balances,
  onPress,
  href,
  disabled,
  selected,
  trailingNote,
  balance,
}: {
  card: FinanceCard
  display: FinanceMoneyDisplay
  balances: CardBalances
  onPress?: () => void
  href?: string
  disabled: boolean
  selected: boolean
  trailingNote?: string
  balance?: { amount: ReactNode; label: string }
}) {
  const [firstBalance] = balances
  const extraCurrencies = balance ? 0 : balances.length - 1
  const balanceLabel =
    balance?.label ?? (card.type === "CREDIT" ? "Disponible" : "Saldo")
  const amount =
    balance?.amount ??
    (firstBalance ? (
      <Money
        value={cardDisplayAmount(firstBalance)}
        display={{ ...display, currency: firstBalance.currency }}
      />
    ) : (
      "Sin saldo"
    ))
  const className = cn(
    "relative flex w-full items-center gap-2.5 overflow-hidden rounded-xl p-2.5 text-left text-white",
    !card.color && "bg-zinc-900",
    disabled ? "cursor-not-allowed" : cn("hover:opacity-95", PRESSABLE_CLASS),
    selected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
  )

  return (
    <ProductRowFrame
      href={href}
      disabled={disabled}
      onPress={onPress}
      className={className}
      style={card.color ? { backgroundColor: card.color } : undefined}
      ariaLabel={`Abrir ${card.name}`}
    >
      <EntitySurface shape="slashes" className={cn(disabled && "opacity-45")} />
      <BrandLogoStack
        className="relative z-10"
        size={22}
        ringClassName="ring-2 ring-zinc-900"
        surfaceColor={card.color}
        logos={[
          {
            kind: "brand",
            name: card.institutionName,
            logoUrl: card.institutionLogoUrl,
          },
          {
            kind: "network",
            network: card.network,
            logoUrl: card.networkLogoUrl,
          },
        ]}
      />
      <span
        className={cn(
          "relative z-10 flex min-w-0 flex-1 flex-col gap-0.5",
          disabled && "opacity-45"
        )}
      >
        <span className="truncate text-sm font-semibold">{card.name}</span>
        <span className="truncate text-[11px] text-white/70">
          {FINANCE_CARD_TYPE_LABEL[card.type]} · •••• {card.lastFour ?? "····"}
        </span>
        {trailingNote ? (
          <span className="truncate text-[11px] text-white/60">
            {trailingNote}
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "relative z-10 flex shrink-0 flex-col items-end",
          disabled && "opacity-45"
        )}
      >
        <span className="text-[9px] tracking-[0.14em] text-white/55 uppercase">
          {balanceLabel}
        </span>
        <span className="text-sm font-bold tabular-nums">
          {amount}
          {extraCurrencies > 0 ? (
            <span className="text-[10px] font-medium text-white/60">
              {" "}
              +{extraCurrencies}
            </span>
          ) : null}
        </span>
      </span>
      {selected ? (
        <span className="relative z-10 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CheckIcon className="size-3.5" aria-hidden />
        </span>
      ) : null}
      {disabled ? <InUseLock onLightSurface={false} /> : null}
    </ProductRowFrame>
  )
}
