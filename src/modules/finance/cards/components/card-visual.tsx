"use client"

import { BrandLogoStack } from "@/src/modules/finance/shared/components/brand-logo-stack"
import { Money } from "@/src/modules/finance/shared/components/money"
import { FINANCE_CARD_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import { CardUtilizationPanel } from "@/src/modules/finance/cards/components/card-utilization-panel"
import {
  cardHeroBalance,
  type CardHeroBalance,
  type FinanceCardDisplayBalance,
} from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import { nextCycleNote } from "@/src/modules/finance/shared/lib/instruments/cards/card-credit"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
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

const CARD_HERO_LABEL_CLASS = "text-[10px] tracking-[0.14em] uppercase"

/** Texto sobre el color de la tarjeta: blanco en tonos oscuros y negro en los claros. */
const CARD_SURFACE_TEXT = {
  dark: {
    name: "text-white",
    label: "text-white/55",
    body: "text-white/80",
    note: "text-white/70",
  },
  light: {
    name: "text-black",
    label: "text-black",
    body: "text-black",
    note: "text-black",
  },
}

export function CardVisual({ card, balances, display }: CardVisualProps) {
  const isCredit = card.type === "CREDIT"
  const cycleNote = isCredit
    ? nextCycleNote({ card, locale: display.locale })
    : null
  // La sombra solo hace falta sobre los tonos claros, donde el blanco pierde contraste.
  const lightSurface = Boolean(card.color && needsWhiteTextShadow(card.color))
  const surfaceText = CARD_SURFACE_TEXT[lightSurface ? "light" : "dark"]
  const heroShadowClassName = lightSurface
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
          <p className={cn("truncate text-sm font-semibold", surfaceText.name)}>
            {card.name}
          </p>
          <Badge variant="tinted">{FINANCE_CARD_TYPE_LABEL[card.type]}</Badge>
        </div>

        <div className="relative z-10 flex flex-col gap-1">
          {balances.length === 0 ? (
            <>
              <p className={cn(CARD_HERO_LABEL_CLASS, surfaceText.label)}>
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
                  <p className={cn(CARD_HERO_LABEL_CLASS, surfaceText.label)}>
                    {CARD_HERO_LABEL[hero.kind]}
                  </p>
                  <p
                    className={cn(
                      "text-3xl font-bold tabular-nums",
                      heroShadowClassName
                    )}
                  >
                    {hero.amount === null ? (
                      "Sin saldo"
                    ) : (
                      <Money
                        value={hero.amount}
                        display={{ ...display, currency: balance.currency }}
                      />
                    )}
                  </p>
                </div>
              )
            })
          )}
        </div>

        <div className="relative z-10 flex items-end justify-between gap-3">
          <p className={cn("tracking-[0.2em]", surfaceText.body)}>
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
      </div>

      {isCredit
        ? balances.map((balance) => (
            <CardUtilizationPanel
              key={balance.id}
              balance={balance}
              display={display}
              onLightSurface={lightSurface}
            />
          ))
        : null}

      {cycleNote ? (
        <p className={cn("px-1 text-xs", surfaceText.note)}>{cycleNote}</p>
      ) : null}
    </div>
  )
}
