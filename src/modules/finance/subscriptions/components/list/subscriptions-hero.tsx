"use client"

import {
  CalendarDaysIcon,
  ClockIcon,
  InboxIcon,
  RepeatIcon,
  TriangleAlertIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { FinanceHero } from "@/src/modules/finance/shared/components/layout/finance-hero"
import { FinanceHeroActions } from "@/src/modules/finance/shared/components/layout/finance-hero-actions"
import { FinanceHeroHeading } from "@/src/modules/finance/shared/components/layout/finance-hero-heading"
import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"
import { FinanceHeroTotal } from "@/src/modules/finance/shared/components/layout/finance-hero-total"
import { SubscriptionsHeroCurrencies } from "@/src/modules/finance/subscriptions/components/list/subscriptions-hero-currencies"
import type { SubscriptionShortcutBadges } from "@/src/modules/finance/subscriptions/lib/subscription-display"
import type { FinanceSubscriptionCurrencyCost } from "@/src/modules/finance/shared/types/entities.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type SubscriptionsHeroProps = {
  monthlyCost: string
  annualCost: string
  activeCount: number
  byCurrency: readonly FinanceSubscriptionCurrencyCost[]
  baseCurrency: string
  badges: SubscriptionShortcutBadges
  loading: boolean
  onUpcoming: () => void
  onAlerts: () => void
  onDetected: () => void
}

/**
 * Cabecera de Suscripciones: el gasto mensual centrado sobre el grid y los
 * cuatro atajos que abren las vistas secundarias.
 */
export function SubscriptionsHero({
  monthlyCost,
  annualCost,
  activeCount,
  byCurrency,
  baseCurrency,
  badges,
  loading,
  onUpcoming,
  onAlerts,
  onDetected,
}: SubscriptionsHeroProps) {
  const locale = useFormatLocale()
  const display = {
    currency: baseCurrency,
    showCents: false,
    compactNumbers: false,
    locale,
  }
  const onlyCurrency = byCurrency.length === 1 ? byCurrency[0] : null
  const nativeOnly =
    onlyCurrency && onlyCurrency.currency !== baseCurrency ? onlyCurrency : null
  const summaryDisplay = {
    ...display,
    currency: nativeOnly?.currency ?? baseCurrency,
  }
  const summaryMonthlyCost = nativeOnly?.monthlyCost ?? monthlyCost
  const summaryAnnualCost = nativeOnly?.annualCost ?? annualCost
  const activeCountLabel = `${activeCount} activa${activeCount === 1 ? "" : "s"}`
  const hasSeveralCurrencies = byCurrency.length > 1

  let costContent: ReactNode
  if (loading) {
    costContent = <Skeleton className="h-10 w-40 self-center" />
  } else if (hasSeveralCurrencies) {
    costContent = (
      <SubscriptionsHeroCurrencies byCurrency={byCurrency} display={display} />
    )
  } else {
    costContent = (
      <FinanceHeroTotal>
        {formatFinanceMoney(summaryMonthlyCost, summaryDisplay)}
      </FinanceHeroTotal>
    )
  }

  return (
    <FinanceHero>
      <FinanceHeroHeading
        label="Gasto mensual"
        icon={<RepeatIcon className="size-4 text-success" aria-hidden />}
      />

      {costContent}

      <p className="text-center text-sm text-muted-foreground">
        {hasSeveralCurrencies
          ? "Cada moneda va por separado; no se convierten entre sí."
          : `${formatFinanceMoney(summaryAnnualCost, summaryDisplay)} al año · ${activeCountLabel}`}
      </p>

      <FinanceHeroActions label="Atajos de Suscripciones">
        <FinanceHeroShortcut
          icon={ClockIcon}
          label="Próximos"
          tone="warning"
          dot={badges.upcoming}
          onPress={onUpcoming}
        />
        <FinanceHeroShortcut
          icon={TriangleAlertIcon}
          label="Alertas"
          tone="danger"
          count={badges.alerts}
          onPress={onAlerts}
        />
        <FinanceHeroShortcut
          icon={InboxIcon}
          label="Detectados"
          tone="info"
          count={badges.detected}
          onPress={onDetected}
        />
        <FinanceHeroShortcut
          icon={CalendarDaysIcon}
          label="Calendario"
          href={APP_ROUTES.app.financeSubscriptionsCalendar}
        />
      </FinanceHeroActions>
    </FinanceHero>
  )
}
