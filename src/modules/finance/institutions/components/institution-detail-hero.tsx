"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { GlossaryHelpButton } from "@/src/modules/help"
import type {
  InstitutionBalance,
  InstitutionBalanceLine,
  InstitutionStackCounts,
} from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { ProductCountItem } from "@/src/modules/finance/products"
import {
  ACCENT_SURFACE_CLASS,
  accentSurface,
} from "@/src/modules/finance/shared/components/layout/accent-surface"
import { DetailHeader } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"
import { Label } from "@/src/shared/components/ui/label"
import {
  CreditCardIcon,
  HandCoinsIcon,
  LandmarkIcon,
  PencilIcon,
} from "lucide-react"

type InstitutionDetailHeroProps = {
  institution: FinanceInstitution
  accent: string
  isCash: boolean
  counts: InstitutionStackCounts
  balanceText: string
  balance: InstitutionBalance | null
  balanceLines: InstitutionBalanceLine[]
  incompleteCardName: string | null
  onCompleteLimit: () => void
}

export function InstitutionDetailHero({
  institution,
  accent,
  isCash,
  counts,
  balanceText,
  balance,
  balanceLines,
  incompleteCardName,
  onCompleteLimit,
}: InstitutionDetailHeroProps) {
  const tone = accentSurface(accent)
  const surface = ACCENT_SURFACE_CLASS[tone]

  return (
    <div
      className={cn("rounded-b-3xl p-4 md:p-6", surface.strong)}
      style={{ background: accent }}
    >
      <DetailHeader
        media={
          <BrandLogo
            name={institution.name}
            logoUrl={institution.logoUrl}
            size={48}
          />
        }
        title={institution.name}
        onLightSurface={tone === "light"}
        subtitle={
          <span
            className={cn(
              "flex items-center gap-3 text-base font-semibold tabular-nums",
              surface.strong
            )}
          >
            <ProductCountItem
              icon={LandmarkIcon}
              count={counts.accounts}
              noun="account"
            />
            {!isCash ? (
              <>
                <span className={cn("h-4 w-px", surface.divider)} />
                <ProductCountItem
                  icon={CreditCardIcon}
                  count={counts.cards}
                  noun="card"
                />
              </>
            ) : null}
            <span className={cn("h-4 w-px", surface.divider)} />
            <ProductCountItem
              icon={HandCoinsIcon}
              count={counts.loans}
              noun="loan"
            />
          </span>
        }
      />

      <div className="mt-8 flex flex-col gap-1 rounded-xl bg-black/20 px-3 py-2">
        <div className="flex items-center gap-1">
          <Label className={cn("text-sm", surface.strong)}>Patrimonio</Label>
          <GlossaryHelpButton slug="patrimonio" className={surface.help} />
        </div>
        {balanceLines.length === 0 ? (
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {balance && balance.value !== null ? (
              <Money value={balance.value} display={balance.display} />
            ) : (
              balanceText
            )}
          </p>
        ) : (
          balanceLines.map((line) => (
            <span
              key={line.currency}
              className="flex items-baseline justify-between gap-2"
            >
              {balanceLines.length > 1 ? (
                <span className={cn("text-xs", surface.muted)}>
                  {line.currency}
                </span>
              ) : null}
              <span
                className={cn(
                  "flex-1 text-right font-bold tracking-tight tabular-nums",
                  balanceLines.length > 1 ? "text-xl" : "text-3xl"
                )}
              >
                {line.value != null && line.display ? (
                  <Money value={line.value} display={line.display} />
                ) : (
                  line.amount
                )}
              </span>
            </span>
          ))
        )}
      </div>

      {incompleteCardName ? (
        <Button
          type="button"
          variant="secondary"
          className={cn("mt-4", surface.softButton)}
          onClick={onCompleteLimit}
        >
          <PencilIcon className="size-4 shrink-0" />
          Completar límite de {incompleteCardName}
        </Button>
      ) : null}
    </div>
  )
}
