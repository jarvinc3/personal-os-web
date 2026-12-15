"use client"

import { BanknoteIcon, Building2Icon, CreditCardIcon } from "lucide-react"

import { InstitutionIrregularityMarks } from "@/src/modules/finance/products/components/institution-irregularity-marks"
import { InstitutionProductCounts } from "@/src/modules/finance/products/components/institution-product-counts"
import type { InstitutionCardModel } from "@/src/modules/finance/products/lib/institution-card"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { EntitySurface } from "@/src/modules/finance/shared/components/entity-surface"
import { Money } from "@/src/modules/finance/shared/components/money"
import { IconBadge } from "@/src/shared/components/data-display/icon-badge"
import { cn } from "@/src/shared/lib/utils"

type InstitutionWalletCardFaceProps = {
  card: InstitutionCardModel
  isFront: boolean
}

export function InstitutionWalletCardFace({
  card,
  isFront,
}: InstitutionWalletCardFaceProps) {
  const hasMultipleCurrencies = card.balanceLines.length > 1
  const KindIcon = card.kind === "institution" ? Building2Icon : CreditCardIcon

  return (
    <>
      <EntitySurface shape="hexagons" />
      <div className="relative z-10 flex items-start justify-between">
        {card.isCash ? (
          <IconBadge size={44} className="bg-white">
            <BanknoteIcon
              className="size-7 text-emerald-700"
              strokeWidth={2.25}
              aria-hidden
            />
          </IconBadge>
        ) : (
          <BrandLogo
            name={card.name || card.monogram}
            logoUrl={card.logoUrl}
            size={44}
          />
        )}
        <span className="flex items-center gap-2">
          <InstitutionIrregularityMarks irregularities={card.irregularities} />
          <KindIcon
            className="size-5"
            style={{ color: "rgba(255,255,255,0.6)" }}
          />
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-center">
        <h3 className="font-display text-3xl leading-tight font-bold text-white">
          {card.name}
        </h3>
        {card.counts ? (
          <InstitutionProductCounts counts={card.counts} />
        ) : (
          <p className="text-base font-semibold text-white">
            {card.productSummary}
          </p>
        )}
      </div>

      {isFront ? (
        <div
          aria-hidden
          className="absolute inset-x-6 z-10 flex justify-between"
          style={{ bottom: "72px" }}
        >
          {Array.from({ length: 12 }).map((_, index) => (
            <span
              key={index}
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--canvas)", opacity: 0.45 }}
            />
          ))}
        </div>
      ) : null}

      <div className="relative z-10 flex flex-col">
        <span className="text-xs tracking-wider text-white/60 uppercase">
          {card.balanceLabel}:
        </span>
        {card.balanceLines.length === 0 ? (
          <span className="text-right font-mono text-2xl font-semibold text-white tabular-nums">
            {card.balance && card.balance.value !== null ? (
              <Money
                value={card.balance.value}
                display={card.balance.display}
              />
            ) : (
              card.balanceAmount
            )}
          </span>
        ) : (
          card.balanceLines.map((line) => (
            <span
              key={line.currency}
              className={cn(
                "font-mono font-semibold text-white tabular-nums",
                hasMultipleCurrencies ? "text-lg" : "text-right text-2xl"
              )}
            >
              {line.value != null && line.display ? (
                <Money value={line.value} display={line.display} />
              ) : (
                line.amount
              )}
            </span>
          ))
        )}
      </div>
    </>
  )
}
