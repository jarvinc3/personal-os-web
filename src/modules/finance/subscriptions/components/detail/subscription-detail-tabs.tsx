"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionPaymentsTab } from "@/src/modules/finance/subscriptions/components/detail/subscription-payments-tab"
import { SubscriptionPriceTab } from "@/src/modules/finance/subscriptions/components/detail/subscription-price-tab"
import { SubscriptionSummaryTab } from "@/src/modules/finance/subscriptions/components/detail/subscription-summary-tab"
import {
  SUBSCRIPTION_DETAIL_TABS,
  type SubscriptionDetailTab,
} from "@/src/modules/finance/subscriptions/lib/subscription-display"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"

type SubscriptionDetailTabsProps = {
  subscription: FinanceSubscription
  display: FinanceMoneyDisplay
  money: FinanceMoneyDisplay
  isEnabled: boolean
  today: Date
  tab: SubscriptionDetailTab
  onSelectTab: (tab: SubscriptionDetailTab) => void
  onRegisterPayment: () => void
}

export function SubscriptionDetailTabs({
  subscription,
  display,
  money,
  isEnabled,
  today,
  tab,
  onSelectTab,
  onRegisterPayment,
}: SubscriptionDetailTabsProps) {
  const tabsBehavior = useTabsBehavior({
    value: tab,
    onValueChange: (value) => onSelectTab(value as SubscriptionDetailTab),
  })

  return (
    <Tabs {...tabsBehavior} className="flex w-full flex-col gap-4">
      <TabsList className="w-full rounded-2xl bg-background">
        <TabsTrigger
          value={SUBSCRIPTION_DETAIL_TABS.summary}
          className="rounded-2xl py-4"
        >
          Resumen
        </TabsTrigger>
        <TabsTrigger
          value={SUBSCRIPTION_DETAIL_TABS.payments}
          className="rounded-2xl py-4"
        >
          Pagos
        </TabsTrigger>
        <TabsTrigger
          value={SUBSCRIPTION_DETAIL_TABS.price}
          className="rounded-2xl py-4"
        >
          Precio
        </TabsTrigger>
      </TabsList>

      <TabsContent value={SUBSCRIPTION_DETAIL_TABS.summary}>
        <SubscriptionSummaryTab subscription={subscription} money={money} />
      </TabsContent>

      <TabsContent value={SUBSCRIPTION_DETAIL_TABS.payments}>
        <SubscriptionPaymentsTab
          subscriptionId={subscription.id}
          enabled={isEnabled}
          display={display}
          canRegister={subscription.status !== "CANCELLED"}
          onRegister={onRegisterPayment}
        />
      </TabsContent>

      <TabsContent value={SUBSCRIPTION_DETAIL_TABS.price}>
        <SubscriptionPriceTab
          subscription={subscription}
          subscriptionId={subscription.id}
          enabled={isEnabled}
          money={money}
          today={today}
        />
      </TabsContent>
    </Tabs>
  )
}
