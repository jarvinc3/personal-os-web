"use client"

import { BrandLogoStack } from "@/src/modules/finance/shared/components/brand-logo-stack"
import { EntitySurface } from "@/src/modules/finance/shared/components/entity-surface"
import { Money } from "@/src/modules/finance/shared/components/money"
import { InUseLock } from "@/src/modules/finance/shared/components/product-rows/in-use-lock"
import { ProductRowFrame } from "@/src/modules/finance/shared/components/product-rows/product-row-frame"
import { FINANCE_CARD_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import {
  cardCreditFacts,
  cardDisplayAmount,
  resolveCardDisplayBalances,
} from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ReactNode } from "react"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { Badge } from "@/src/shared/components/ui/badge"

export type CardBalances = ReturnType<typeof resolveCardDisplayBalances>

function creditBalanceDetails({
  isCredit,
  facts,
  moneyDisplay,
}: {
  isCredit: boolean
  facts: ReturnType<typeof cardCreditFacts>
  moneyDisplay: FinanceMoneyDisplay
}): ReactNode {
  if (!isCredit) {
    return null
  }
  if (!facts) {
    return <p className="text-[11px] text-white/70">Balance incompleto</p>
  }
  return (
    <>
      <p className="text-[11px] text-white/70 tabular-nums">
        Utilización {Math.round(facts.utilizationPct)}% · Deuda{" "}
        <Money value={facts.debt} display={moneyDisplay} />
      </p>
      <p className="text-[11px] text-white/60 tabular-nums">
        Límite <Money value={facts.creditLimit} display={moneyDisplay} />
      </p>
    </>
  )
}

export function CardProductFull({
  card,
  display,
  balances,
  onPress,
  href,
  disabled,
  style,
}: {
  card: FinanceCard
  display: FinanceMoneyDisplay
  balances: CardBalances
  onPress?: () => void
  href?: string
  disabled: boolean
  style?: { backgroundColor: string }
}) {
  const className = cn(
    "relative flex w-full flex-col gap-4 overflow-hidden rounded-2xl bg-zinc-900 p-4 text-left text-white",
    disabled ? "cursor-not-allowed" : cn("hover:opacity-95", PRESSABLE_CLASS)
  )
  const isCredit = card.type === "CREDIT"

  return (
    <ProductRowFrame
      href={href}
      disabled={disabled}
      onPress={onPress}
      className={className}
      style={style}
    >
      <EntitySurface shape="slashes" className={cn(disabled && "opacity-45")} />

      <div
        className={cn(
          "relative z-10 flex items-center justify-between gap-3",
          disabled && "opacity-45"
        )}
      >
        <p className="truncate text-sm font-semibold text-white">{card.name}</p>
        <Badge variant="tinted">{FINANCE_CARD_TYPE_LABEL[card.type]}</Badge>
      </div>

      <div
        className={cn(
          "relative z-10 flex min-w-0 flex-col",
          disabled && "opacity-45"
        )}
      >
        <p
          className={cn(
            "tracking-[0.14em] text-white/55 uppercase",
            "text-[10px]"
          )}
        >
          {isCredit ? "Disponible" : "Saldo"}
        </p>
        {balances.length === 0 ? (
          <p className="text-xl font-bold tabular-nums">Sin saldo</p>
        ) : (
          balances.map((balance) => {
            const facts = isCredit ? cardCreditFacts(balance) : null
            const moneyDisplay = {
              ...display,
              currency: balance.currency,
            }
            return (
              <div key={balance.id} className="flex flex-col">
                <p className="text-xl font-bold tabular-nums">
                  <Money
                    value={cardDisplayAmount(balance)}
                    display={moneyDisplay}
                  />
                </p>
                {creditBalanceDetails({ isCredit, facts, moneyDisplay })}
              </div>
            )
          })
        )}
      </div>

      <div
        className={cn(
          "relative z-10 flex items-end justify-between gap-3",
          disabled && "opacity-45"
        )}
      >
        <p className="tracking-[0.2em] text-white/80">
          •••• {card.lastFour ?? "····"}
        </p>
        <BrandLogoStack
          size={28}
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
      </div>
      {disabled ? <InUseLock onLightSurface={false} /> : null}
    </ProductRowFrame>
  )
}
