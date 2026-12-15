"use client"

import {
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
import type { SubscriptionMonthOverview } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import type { SubscriptionShortcutBadges } from "@/src/modules/finance/subscriptions/lib/subscription-display"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type SubscriptionsHeroProps = {
  month: SubscriptionMonthOverview | null
  baseCurrency: string
  badges: SubscriptionShortcutBadges
  loading: boolean
  onUpcoming: () => void
  onAlerts: () => void
  onDetected: () => void
}

function heroSubtitle(input: {
  month: SubscriptionMonthOverview | null
  hasSeveralCurrencies: boolean
}): string {
  if (input.month === null) {
    return "No se pudo cargar el resumen del mes."
  }
  if (input.hasSeveralCurrencies) {
    return "Cada moneda va por separado; no se convierten entre sí."
  }
  const count = input.month.summary.count
  if (count === 0) {
    return "Sin cobros este mes"
  }
  return `${count} cobro${count === 1 ? "" : "s"}`
}

/**
 * Cabecera de Suscripciones: el gasto del mes seleccionado centrado sobre el
 * grid y los tres atajos que abren las hojas de la vista.
 */
export function SubscriptionsHero({
  month,
  baseCurrency,
  badges,
  loading,
  onUpcoming,
  onAlerts,
  onDetected,
}: SubscriptionsHeroProps) {
  const locale = useFormatLocale()
  const display = {
    currency: month?.summary.currency ?? baseCurrency,
    showCents: false,
    compactNumbers: false,
    locale,
  }
  const byCurrency = month?.byCurrency ?? []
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
        {formatFinanceMoney(month?.summary.total ?? null, display)}
      </FinanceHeroTotal>
    )
  }

  const subtitle = heroSubtitle({ month, hasSeveralCurrencies })

  return (
    <FinanceHero>
      <FinanceHeroHeading
        label="Gasto del mes"
        icon={<RepeatIcon className="size-4 text-success" aria-hidden />}
      />

      {costContent}

      {loading ? null : (
        <p className="text-center text-sm text-muted-foreground">{subtitle}</p>
      )}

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
      </FinanceHeroActions>
    </FinanceHero>
  )
}
