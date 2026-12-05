"use client"

import {
  BrandLogo,
  CardNetworkMark,
} from "@/src/modules/finance/shared/components/brand-logo"
import { GlossaryHelpButton } from "@/src/modules/help"
import { FINANCE_CARD_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import {
  cardDisplayAmount,
  cardHeroBalance,
  cardUtilization,
  type CardHeroBalance,
  type FinanceCardDisplayBalance,
} from "@/src/modules/finance/shared/lib/instruments/card-balances"
import { nextCycleNote } from "@/src/modules/finance/shared/lib/instruments/card-credit"
import {
  formatFinanceMoney,
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { needsWhiteTextShadow } from "@/src/shared/appearance"
import { Badge } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"

type CardVisualProps = {
  card: FinanceCard
  balances: readonly FinanceCardDisplayBalance[]
  display: FinanceMoneyDisplay
}

const CARD_HERO_LABEL: Record<CardHeroBalance["kind"], string> = {
  balance: "Saldo",
  available: "Disponible",
  debt: "Deuda",
}

export function CardVisual({ card, balances, display }: CardVisualProps) {
  const isCredit = card.type === "CREDIT"
  const cycleNote = isCredit
    ? nextCycleNote({ card, locale: display.locale })
    : null
  // La sombra solo hace falta sobre los tonos claros, donde el blanco pierde contraste.
  const heroShadowClassName =
    card.color && needsWhiteTextShadow(card.color)
      ? "[text-shadow:0_1px_2px_rgb(0_0_0_/_0.45)]"
      : null

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          "relative flex flex-col gap-6 overflow-hidden rounded-3xl p-5 text-white ring-1 ring-white/15",
          !card.color && "bg-zinc-900"
        )}
        style={card.color ? { backgroundColor: card.color } : undefined}
      >
        <span aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute top-[-45%] right-[-12%] h-[190%] w-[38%] rotate-22 bg-black/20" />
          <span className="absolute bottom-[-45%] left-[-18%] h-28 w-[62%] -rotate-6 rounded-4xl bg-white/10" />
        </span>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <p className="truncate text-sm font-semibold">{card.name}</p>
          <Badge variant="tinted">{FINANCE_CARD_TYPE_LABEL[card.type]}</Badge>
        </div>

        <div className="relative z-10 flex flex-col gap-1">
          {balances.length === 0 ? (
            <>
              <p className="text-[10px] tracking-[0.14em] text-white/55 uppercase">
                {isCredit ? "Disponible" : "Saldo"}
              </p>
              <p className={cn("text-3xl font-bold", heroShadowClassName)}>
                Sin saldo
              </p>
            </>
          ) : (
            balances.map((balance) => {
              const hero = cardHeroBalance(balance, card.type)
              return (
                <div key={balance.id} className="flex flex-col gap-1">
                  <p className="text-[10px] tracking-[0.14em] text-white/55 uppercase">
                    {CARD_HERO_LABEL[hero.kind]}
                  </p>
                  <p
                    className={cn(
                      "text-3xl font-bold tabular-nums",
                      heroShadowClassName
                    )}
                  >
                    {hero.amount === null
                      ? "Sin saldo"
                      : formatFinanceMoney(hero.amount, {
                          ...display,
                          currency: balance.currency,
                        })}
                  </p>
                </div>
              )
            })
          )}
        </div>

        <div className="relative z-10 flex items-end justify-between gap-3">
          <p className="tracking-[0.2em] text-white/80">
            •••• {card.lastFour ?? "····"}
          </p>
          <span className="inline-flex items-center gap-1">
            <BrandLogo
              name={card.institutionName}
              logoUrl={card.institutionLogoUrl}
              size={28}
            />
            <CardNetworkMark
              network={card.network}
              logoUrl={card.networkLogoUrl}
              size={28}
            />
          </span>
        </div>
      </div>

      {isCredit
        ? balances.map((balance) => {
            const available = cardDisplayAmount(balance)
            const creditLimitValue = parseFinanceMoney(
              balance.creditLimit ?? null
            )
            if (creditLimitValue === null || available === null) {
              return null
            }
            const utilization = cardUtilization({
              available,
              creditLimit: creditLimitValue,
            })
            if (utilization === null) {
              return null
            }
            const moneyDisplay = { ...display, currency: balance.currency }
            return (
              <div
                key={balance.id}
                className="flex flex-col gap-2 rounded-xl bg-white/10 p-3 text-white"
              >
                <div className="flex items-center justify-between gap-3 text-xs text-white/70">
                  <span>
                    Utilización {Math.round(utilization.utilizationPct)}%
                  </span>
                  <span>
                    Disponible {formatFinanceMoney(available, moneyDisplay)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-white"
                    style={{
                      width: `${Math.min(100, utilization.utilizationPct)}%`,
                    }}
                  />
                </div>
                <p className="flex items-center gap-1 text-xs text-white/70">
                  Límite {formatFinanceMoney(creditLimitValue, moneyDisplay)}
                  <GlossaryHelpButton
                    slug="limite-de-credito"
                    className="text-white/70 hover:text-white"
                  />
                </p>
                {utilization.overdraft > 0 ? (
                  <p className="text-xs font-medium text-white">
                    Sobregiro{" "}
                    {formatFinanceMoney(utilization.overdraft, moneyDisplay)}
                  </p>
                ) : null}
              </div>
            )
          })
        : null}

      {cycleNote ? (
        <p className="px-1 text-xs text-white/70">{cycleNote}</p>
      ) : null}
    </div>
  )
}
