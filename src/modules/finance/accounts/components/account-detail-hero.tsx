"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { DetailHeader } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { FINANCE_ACCOUNT_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities"
import { GlossaryHelpButton } from "@/src/modules/help"
import { Label } from "@/src/shared/components/ui/label"

type AccountDetailHeroProps = {
  account: FinanceAccount
  money: FinanceMoneyDisplay
  accent: string
  monthChip: string
  monthTotals: { income: number; expenses: number }
}

/** Brand, balance and month totals of the account detail. */
export function AccountDetailHero({
  account,
  money,
  accent,
  monthChip,
  monthTotals,
}: AccountDetailHeroProps) {
  return (
    <div className="-mx-4 -mt-4 overflow-hidden md:-mx-6">
      <div
        className="relative overflow-hidden rounded-b-3xl p-4 text-white md:p-6"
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
          />
          <div className="mt-8 flex flex-col gap-1 rounded-xl bg-black/20 px-3 py-2">
            <div className="flex items-center gap-1">
              <Label className="text-sm text-foreground">Saldo</Label>
              <GlossaryHelpButton
                slug="saldo"
                className="text-white/70 hover:text-white"
              />
            </div>
            <p className="text-3xl font-bold tracking-tight tabular-nums">
              {formatFinanceMoney(account.balance, money)}
            </p>
            <div className="flex items-center justify-between text-sm text-white/70">
              <span>
                Libre {formatFinanceMoney(account.freeBalance, money)}
              </span>
              <span>
                Apartado {formatFinanceMoney(account.earmarkedAmount, money)}
              </span>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-black/20 px-3 py-2">
              <p className="text-[11px] tracking-wide text-white/70 uppercase">
                Ingresos -{monthChip}
              </p>
              <p className="mt-1 text-sm font-semibold text-[color-mix(in_srgb,var(--success)_42%,white)] tabular-nums">
                + {formatFinanceMoney(monthTotals.income, money)}
              </p>
            </div>
            <div className="rounded-xl bg-black/20 px-3 py-2">
              <p className="text-[11px] tracking-wide text-white/70 uppercase">
                Egresos -{monthChip}
              </p>
              <p className="mt-1 text-sm font-semibold text-[color-mix(in_srgb,var(--destructive)_55%,white)] tabular-nums">
                − {formatFinanceMoney(monthTotals.expenses, money)}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-white/60">
            Los totales no incluyen transferencias.
          </p>
        </div>
      </div>
    </div>
  )
}
