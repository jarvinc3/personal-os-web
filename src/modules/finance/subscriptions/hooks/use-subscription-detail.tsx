"use client"

import { useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { MoreVerticalIcon } from "lucide-react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useSubscription } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  SUBSCRIPTION_DETAIL_TAB_PARAM,
  subscriptionDetailTabFromParam,
  withSubscriptionDetailTab,
  type SubscriptionDetailTab,
} from "@/src/modules/finance/subscriptions/lib/subscription-display"
import { Button } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type SubscriptionDetailInput = {
  subscriptionId: string
}

export function useSubscriptionDetailScreen({
  subscriptionId,
}: SubscriptionDetailInput) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const [today] = useState(() => new Date())
  const editSheet = useSheetParam(FINANCE_SHEET_KEYS.subscription)
  const optionsSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionOptions)
  const paymentSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionPayment)
  const openOptionsSheet = optionsSheet.setOpen
  const tab = subscriptionDetailTabFromParam(
    searchParams.get(SUBSCRIPTION_DETAIL_TAB_PARAM)
  )
  const subscriptionQuery = useSubscription(isEnabled, subscriptionId)
  const subscription = subscriptionQuery.data ?? null
  const display: FinanceMoneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const windowDays = config.subscriptions.reminderDaysBefore

  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="icon"
        className="size-9 rounded-full"
        aria-label="Opciones de la suscripción"
        disabled={!subscription}
        onClick={() => openOptionsSheet(true)}
      >
        <MoreVerticalIcon className="size-4.5" aria-hidden="true" />
      </Button>
    ),
    [subscription, openOptionsSheet]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeSubscriptions)

  usePageHeader(
    {
      variant: "secondary",
      title: subscription?.name ?? "Suscripción",
      onBack: handleBack,
      actions: headerActions,
    },
    [handleBack, subscription?.name, headerActions]
  )

  function selectDetailTab(next: SubscriptionDetailTab) {
    const query = withSubscriptionDetailTab(searchParams.toString(), next)
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return {
    isEnabled,
    display,
    today,
    windowDays,
    tab,
    subscriptionQuery,
    subscription,
    editSheet,
    optionsSheet,
    paymentSheet,
    selectDetailTab,
  }
}
