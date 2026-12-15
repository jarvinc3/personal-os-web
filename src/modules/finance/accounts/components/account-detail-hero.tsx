"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import {
  ACCENT_SURFACE_CLASS,
  accentSurface,
} from "@/src/modules/finance/shared/components/layout/accent-surface"
import { DetailHeader } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Money } from "@/src/modules/finance/shared/components/money"
import { FINANCE_ACCOUNT_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { GlossaryHelpButton } from "@/src/modules/help"
import { Label } from "@/src/shared/components/ui/label"
import { cn } from "@/src/shared/lib/utils"

type AccountDetailHeroProps = {
  account: FinanceAccount
  money: FinanceMoneyDisplay
  accent: string
  monthChip: string
  monthTotals: { income: number; expenses: number }
}

export function AccountDetailHero({
  account,
  money,
  accent,
  monthChip,
  monthTotals,
}: AccountDetailHeroProps) {
  const tone = accentSurface(accent)
  const surface = ACCENT_SURFACE_CLASS[tone]

  return (
    <div className="-mx-4 -mt-4 overflow-hidden md:-mx-6">
      <div
        className={cn(
          "relative overflow-hidden rounded-b-3xl p-4 md:p-6",
          surface.strong
        )}
        style={{
          background: accent,
        }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute -top-8 -right-12 size-56 rounded-full bg-white/15" />
          <span className="absolute right-16 -bottom-15 size-48 rounded-full bg-black/15" />
        </span>
        <div className="relative z-10">
          <DetailHeader
            media={
              <BrandLogo
                name={account.institutionName ?? account.name}
                logoUrl={account.institutionLogoUrl}
                size={48}
              />
            }
            title={account.name}
            subtitle={`${FINANCE_ACCOUNT_TYPE_LABEL[account.type]} · ${account.currency}`}
            onLightSurface={tone === "light"}
          />
          <div className="mt-8 flex flex-col gap-1 rounded-xl bg-black/20 px-3 py-2">
            <div className="flex items-center gap-1">
              <Label className={cn("text-sm", surface.strong)}>Saldo</Label>
              <GlossaryHelpButton slug="saldo" className={surface.help} />
            </div>
            <p className="text-3xl font-bold tracking-tight tabular-nums">
              <Money value={account.balance} display={money} />
            </p>
            <div
              className={cn(
                "flex items-center justify-between text-sm",
                surface.muted
              )}
            >
              <span>
                Libre <Money value={account.freeBalance} display={money} />
              </span>
              <span>
                Apartado{" "}
                <Money value={account.earmarkedAmount} display={money} />
              </span>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/20 px-3 py-2">
              <p
                className={cn(
                  "text-[11px] tracking-wide uppercase",
                  surface.muted
                )}
              >
                Ingresos -{monthChip}
              </p>
              <p
                className={cn(
                  "mt-1 text-sm font-semibold tabular-nums",
                  surface.positive
                )}
              >
                <Money value={monthTotals.income} display={money} sign="+" />
              </p>
            </div>
            <div className="rounded-xl bg-black/20 px-3 py-2">
              <p
                className={cn(
                  "text-[11px] tracking-wide uppercase",
                  surface.muted
                )}
              >
                Egresos -{monthChip}
              </p>
              <p
                className={cn(
                  "mt-1 text-sm font-semibold tabular-nums",
                  surface.negative
                )}
              >
                <Money value={monthTotals.expenses} display={money} sign="−" />
              </p>
            </div>
          </div>
          <p className={cn("mt-2 text-[11px]", surface.faint)}>
            Los totales no incluyen transferencias.
          </p>
        </div>
      </div>
    </div>
  )
}
